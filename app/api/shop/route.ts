import { BlobError, BlobPreconditionFailedError } from "@vercel/blob";
import { randomUUID, createHash, timingSafeEqual } from "node:crypto";
import {
  database,
  throttled,
  catalog,
  authorized,
  snapshot,
  session,
  save,
  commit,
} from "@/lib/store";
import { Order, readBasket, statuses, productImage, photos } from "@/lib/shop";
import sharp from "sharp";
export const dynamic = "force-dynamic";
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => reply({ error }, status);
const text = (v: unknown, length = 100) =>
  typeof v === "string" ? v.trim().slice(0, length) : "";
const hash = (s: string) => createHash("sha256").update(s).digest();
function receipt(order: Order) {
  const {
    id,
    items,
    destination,
    status,
    tracking,
    amount,
    paidAt,
    refundedAt,
    shipping,
    names,
    created,
  } = order;
  return {
    id,
    items,
    destination,
    status,
    tracking,
    amount,
    paidAt,
    refundedAt,
    shipping,
    names,
    created,
    payment: status === 1 && !paidAt && !refundedAt ? order.payment : "",
  };
}
function storageError(error: unknown) {
  if (error instanceof BlobPreconditionFailedError)
    return fail("Shop changed. Refresh and retry.", 409);
  if (error instanceof BlobError) {
    console.error("Shop storage unavailable", error.name);
    return fail("Shop storage unavailable. Please try again.", 503);
  }
  if (
    !(error instanceof Error) ||
    !("code" in error) ||
    !String(error.code).includes("SQLITE")
  )
    throw error;
  console.error(
    "Store database error",
    error.code,
    "errcode" in error ? error.errcode : "",
  );
  return fail(
    "Storage unavailable. Refresh and check the last change before retrying.",
    503,
  );
}
export async function GET() {
  try {
    return await readStock();
  } catch (error) {
    return storageError(error);
  }
}
async function readStock() {
  if (!process.env.SHOP_ADMIN_KEY) return reply({ stock: {}, enabled: false });
  const db = await database();
  try {
    return reply({
      enabled: true,
      stock: Object.fromEntries(
        catalog(db).products.map((p) => [
          p.id,
          { price: p.price, available: p.inStock, quantity: p.quantity },
        ]),
      ),
    });
  } finally {
    await db.close();
  }
}
export async function POST(req: Request) {
  try {
    return await handle(req);
  } catch (error) {
    return storageError(error);
  }
}
async function handle(req: Request) {
  const key = process.env.SHOP_ADMIN_KEY;
  if (!key) return fail("Set SHOP_ADMIN_KEY on the server first.", 503);
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Invalid request", 403);
  const max = 7_000_000;
  if (Number(req.headers.get("content-length")) > max)
    return fail("Request too large", 413);
  const reader = req.body?.getReader();
  if (!reader) return fail("Missing request body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return fail("Request too large", 413);
    }
    chunks.push(value);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return fail("Invalid JSON");
  }
  if (!body || typeof body.action !== "string") return fail("Invalid request");
  const { action } = body;
  const id = text(body.id);
  if (action === "request" || action === "customer") {
    const phone = text(body.phone, 24);
    if (
      phone &&
      (!/^[+]?[0-9 ()-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, "")) ||
        body.phone.trim().length > 24)
    )
      return fail("Invalid phone");
  }
  if (
    action === "request" &&
    (!body.items || typeof body.items !== "object" || Array.isArray(body.items))
  )
    return fail("Invalid basket");
  const db = await database(true);
  try {
    if (throttled(db, req, action))
      return fail("Too many attempts. Try again in five minutes.", 429);
    if (action === "login" || action === "logout") {
      if (
        action === "login" &&
        !timingSafeEqual(hash(text(body.key, 512)), hash(key))
      )
        return fail("Incorrect owner key.", 401);
      await session(
        db,
        action === "login",
        req.headers.get("x-forwarded-proto") === "https" ||
          req.url.startsWith("https:"),
      );
      return reply(action === "login" ? snapshot(db) : {});
    }
    if (!["track", "request"].includes(action) && !(await authorized(db)))
      return fail("Sign in to continue.", 401);
    if (action === "revision")
      return reply({
        revision:
          db.prepare("SELECT data FROM settings WHERE id='revision'").get()
            ?.data || "initial",
      });
    if (action === "list") return reply(snapshot(db));
    if (action === "track") {
      const row = db.prepare("SELECT data FROM requests WHERE id=?").get(id);
      if (!row) return fail("Unknown reference", 404);
      return reply(receipt(JSON.parse(row.data)));
    }
    let encoded = "";
    if (action === "product" && body.upload) {
      if (typeof body.upload !== "string" || body.upload.length > 6700000)
        return fail("Choose an image under 5 MB.");
      try {
        const file = Buffer.from(body.upload.split(",").pop(), "base64");
        if (file.length > 5000000) return fail("Choose an image under 5 MB.");
        const pic = sharp(file, {
          limitInputPixels: 25000000,
        });
        if (
          !["jpeg", "png", "webp"].includes((await pic.metadata()).format || "")
        )
          return fail("Use JPEG, PNG or WebP.");
        encoded = (
          await pic
            .rotate()
            .resize({ width: 1440, withoutEnlargement: true })
            .webp({ quality: 88 })
            .toBuffer()
        ).toString("base64");
      } catch {
        return fail("Unable to read this image.");
      }
    }
    db.exec("BEGIN IMMEDIATE");
    const data = snapshot(db, action === "request" ? id : undefined);
    const { products, categories, content, customers, orders } = data;
    const order = orders.find((o) => o.id === id);
    if (action === "request") {
      const destination = text(body.destination, 80);
      const items = readBasket(body.items, products);
      if (
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
          id,
        ) ||
        !destination ||
        !Object.keys(items).length ||
        Object.keys(items).length !== Object.keys(body.items).length
      )
        return fail("Invalid request");
      if (order) {
        if (
          Object.keys(order.items).length !== Object.keys(items).length ||
          Object.entries(items).some(([key, n]) => order.items[key] !== n) ||
          order.destination !== destination
        )
          return fail("Conflict", 409);
        return reply(receipt(order));
      }
      if (
        products.some(
          (p) =>
            items[p.id] && (!p.inStock || items[p.id] > (p.quantity ?? 99)),
        )
      )
        return fail("Unavailable", 409);
      const phone = text(body.phone, 24).replace(/\D/g, "");
      const name = text(body.name);
      if (text(body.phone) && !/^\d{7,15}$/.test(phone))
        return fail("Invalid phone");
      const customer = phone
        ? customers.find((c) => c.phone === phone)?.id || randomUUID()
        : undefined;
      if (customer && !customers.some((c) => c.id === customer)) {
        customers.push({ id: customer, name: name || phone, phone, notes: "" });
        save(db, "customers", JSON.stringify(customers));
      }
      const names = Object.fromEntries(
        products.filter((p) => items[p.id]).map((p) => [p.id, p.name.en]),
      );
      const record: Order = {
        id,
        destination,
        items,
        names,
        created: new Date().toISOString(),
        status: 0,
        payment: "",
        tracking: "",
      };
      db.prepare("INSERT INTO requests VALUES (?,?)").run(
        id,
        JSON.stringify({ ...record, customer }),
      );
      commit(db);
      return reply(record);
    }
    if (body.revision !== data.revision)
      return fail("Data changed. Refresh before saving.", 409);
    const name = { en: text(body.en), ml: text(body.ml) || text(body.en) };
    const entityId = id || randomUUID();
    const kind = action === "delete" ? body.kind : action;
    if (action === "delete" && !id) return fail("Missing record ID.");
    if (
      id &&
      ((kind === "category" && !categories.some((c) => c.id === id)) ||
        (kind === "customer" && !customers.some((c) => c.id === id)) ||
        (kind === "product" && !products.some((p) => p.id === id)))
    )
      return fail("Record no longer exists.", 404);
    if (action === "product") {
      if (typeof body.available !== "boolean")
        return fail("Choose availability.");
      const old = products.find((p) => p.id === id);
      if (id && !old) return fail("Unknown product");
      const quantity =
        body.quantity === undefined ? (old?.quantity ?? null) : body.quantity;
      if (
        quantity === null &&
        orders.some((o) => o.allocated?.[id] && o.status !== 4)
      )
        return fail("Complete or cancel allocated orders first.");
      if (
        quantity !== null &&
        (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 1000000)
      )
        return fail("Check available units.");
      const price = body.price;
      if (
        !name.en ||
        !categories.some((c) => c.id === body.categoryId) ||
        !["pair", "piece", "trio", "pack of 5"].includes(body.unit) ||
        !(price === null || (Number.isSafeInteger(price) && price > 0))
      )
        return fail("Check the product name, category, unit and price.");
      const kept =
        old?.images.filter(
          (url) => !Array.isArray(body.removed) || !body.removed.includes(url),
        ) || [];
      if (old && !kept.length && !encoded)
        return fail("Keep a product photo or upload a replacement.");
      if (encoded && kept.length >= 5)
        return fail(
          "Remove one photo before adding another. Five photos maximum.",
        );
      let image = kept[0] || body.image;
      if (encoded) {
        const photo = randomUUID();
        db.prepare("INSERT INTO pictures VALUES (?,?)").run(photo, encoded);
        image = "/api/media/" + photo;
      } else if (!old && !photos.some((_, i) => productImage(i) === image))
        return fail("Select an image.");
      const description = {
        en: text(body.description, 1500),
        ml: text(body.translation, 1500) || text(body.description, 1500),
      };
      const tags: (typeof products)[number]["tags"] = [];
      for (const tag of ["beginner", "colourful", "pair", "shrimp"] as const)
        if (Array.isArray(body.tags) && body.tags.includes(tag)) tags.push(tag);
      const fields = {
        name,
        description,
        price,
        unit: body.unit,
        categoryId: body.categoryId,
        images: Array.from(new Set<string>([image, ...kept])),
        quantity,
        listed: !!body.available,
        inStock: !!body.available && quantity !== 0,
        featured: !!body.featured,
        tags,
        size: text(body.size),
        temperature: text(body.temperature),
        phRange: text(body.phRange),
      };
      if (old) Object.assign(old, fields);
      else
        products.unshift({
          ...fields,
          id: entityId,
          slug: entityId,
          careLevel: "Easy",
        });
    } else if (action === "category") {
      if (
        !name.en ||
        categories.some(
          (c) =>
            c.id !== id && c.name.en.toLowerCase() === name.en.toLowerCase(),
        )
      )
        return fail("Enter a unique category name.");
      const existing = categories.find((c) => c.id === id);
      if (existing) existing.name = name;
      else categories.push({ id: entityId, name });
    } else if (action === "customer") {
      const phone = text(body.phone, 24).replace(/\D/g, "");
      if (
        !name.en ||
        !/^\d{7,15}$/.test(phone) ||
        customers.some((c) => c.id !== id && c.phone === phone)
      )
        return fail("Enter a name and unique phone number (7–15 digits).");
      const fields = { name: name.en, phone, notes: text(body.notes, 1500) };
      const existing = customers.find((c) => c.id === id);
      if (existing) Object.assign(existing, fields);
      else customers.push({ id: entityId, ...fields });
    } else if (action === "content") {
      for (const field of ["title", "accent", "intro", "story", "shipping"])
        for (const lang of ["en", "ml"])
          content[field + lang] = text(
            body[field + lang],
            field === "title" || field === "accent" ? 35 : 1000,
          );
    } else if (action === "delete") {
      if (body.kind === "product") {
        if (orders.some((o) => o.allocated?.[id] && o.status !== 4))
          return fail("Complete or cancel allocated orders first.");
        if (products.length === 1)
          return fail("Keep at least one product for the homepage.");
        for (const o of orders.filter((o) => o.items[id])) {
          o.names = {
            ...o.names,
            [id]:
              o.names?.[id] || products.find((p) => p.id === id)?.name.en || id,
          };
          db.prepare("UPDATE requests SET data=? WHERE id=?").run(
            JSON.stringify(o),
            o.id,
          );
        }
        data.products = products.filter((p) => p.id !== id);
      } else if (body.kind === "category") {
        if (products.some((p) => p.categoryId === id))
          return fail("Move the products to another category first.");
        data.categories = categories.filter((c) => c.id !== id);
      } else if (body.kind === "customer") {
        if (orders.some((o) => o.customer === id))
          return fail("Unlink this customer from their orders first.");
        data.customers = customers.filter((c) => c.id !== id);
      } else return fail("Invalid selection");
    } else if (action === "update" && order) {
      const { status, amount } = body;
      if (
        (body.paid !== undefined && typeof body.paid !== "boolean") ||
        (body.refunded !== undefined && typeof body.refunded !== "boolean")
      )
        return fail("Invalid payment status.");
      const paid = body.paid ?? !!order.paidAt;
      const refunded = body.refunded ?? !!order.refundedAt;
      const payment = text(body.payment ?? order.payment, 500);
      const customer = text(body.customer ?? order.customer);
      if (
        !Number.isInteger(status) ||
        !statuses[status] ||
        !Number.isSafeInteger(amount) ||
        amount < 0 ||
        (paid && !amount) ||
        (customer && !customers.some((c) => c.id === customer)) ||
        (payment &&
          !/^https:\/\/(rzp\.io|razorpay\.me|buy\.stripe\.com)\/[A-Za-z0-9_/-]+$/.test(
            payment,
          ))
      )
        return fail("Check the amount, customer and hosted payment link.");
      const shipping = Number(body.shipping ?? order.shipping ?? 0);
      if (!Number.isSafeInteger(shipping) || shipping < 0 || shipping > amount)
        return fail("Shipping must be included in the total.");
      if (refunded && (!order.paidAt || !paid))
        return fail("Only verified payments can be refunded.");
      const allocated = { ...order.allocated };
      // Only a first confirmation consumes stock. Reversal restores exactly the units taken.
      const active = status >= 1 && status <= 4;
      const wasActive = order.status >= 1 && order.status <= 4;
      if (!active && wasActive) {
        for (const [pid, count] of Object.entries(allocated)) {
          const item = products.find((p) => p.id === pid);
          if (!item || item.quantity == null)
            return fail(
              "Restore quantity tracking before reversing this order.",
            );
          item.quantity += count;
          item.inStock = item.listed !== false;
          delete allocated[pid];
        }
      } else if (active && !wasActive) {
        for (const [pid, count] of Object.entries(order.items)) {
          const item = products.find((p) => p.id === pid);
          if (
            !item ||
            !item.inStock ||
            (item.quantity != null && item.quantity < count)
          )
            return fail(
              "Insufficient stock. Review products before confirming.",
              409,
            );
          if (item.quantity != null) {
            item.quantity -= count;
            item.inStock = item.quantity > 0;
            allocated[pid] = count;
          }
        }
      }
      const updated = {
        ...order,
        allocated,
        shipping,
        status,
        refundedAt: refunded
          ? order.refundedAt || new Date().toISOString()
          : "",
        amount,
        paidAt: paid ? order.paidAt || new Date().toISOString() : "",
        customer,
        payment,
        tracking: text(body.tracking ?? order.tracking),
      };
      db.prepare("UPDATE requests SET data=? WHERE id=?").run(
        JSON.stringify(updated),
        id,
      );
    } else return fail("Unknown action");
    save(
      db,
      "catalog",
      JSON.stringify({
        products: data.products,
        categories: data.categories,
        content,
      }),
    );
    db.prepare("INSERT INTO activity VALUES(?,?)").run(
      action === "update"
        ? "Order #" + id.slice(0, 8) + " · " + statuses[body.status]
        : action === "delete"
          ? "Deleted " + body.kind
          : "Saved " + action,
      new Date().toISOString(),
    );
    db.exec(
      "DELETE FROM activity WHERE rowid <= (SELECT MAX(rowid)-200 FROM activity)",
    );
    if (action === "product" || action === "delete") {
      const referenced = new Set(data.products.flatMap((p) => p.images));
      for (const row of db.prepare("SELECT id FROM pictures").all()) {
        if (!referenced.has("/api/media/" + row.id))
          db.prepare("DELETE FROM pictures WHERE id=?").run(row.id);
      }
    }
    if (
      action === "customer" ||
      (action === "delete" && body.kind === "customer")
    )
      save(db, "customers", JSON.stringify(data.customers));
    commit(db);
    return reply(snapshot(db));
  } finally {
    await db.close();
  }
}
