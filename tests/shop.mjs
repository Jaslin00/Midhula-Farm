import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";

test("Owner sessions, media, inventory, payment records and backups", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "mfh-test-"));
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  socket.close();
  const env = {
    ...process.env,
    SHOP_ADMIN_KEY: randomUUID(),
    SHOP_DB: join(dir, "test.sqlite"),
    BACKUP_DIR: join(dir, "backups"),
  };
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    { env, stdio: "inherit" },
  );
  t.after(() => child.kill());
  const base = "http://127.0.0.1:" + port;
  for (let i = 0; i < 80; i++) {
    if (
      await fetch(base + "/api/shop")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((r) => setTimeout(r, 200));
  }
  let cookie = "",
    state = {};
  async function post(action, fields = {}, status = 200, guest = false) {
    const r = await fetch(base + "/api/shop", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: guest ? "" : cookie,
      },
      body: JSON.stringify({ action, revision: state.revision, ...fields }),
    });
    const data = await r.json();
    assert.equal(r.status, status, action + " " + (data.error || ""));
    if (action === "login" && r.ok) {
      const header = r.headers.get("set-cookie");
      assert.match(header, /HttpOnly/i);
      cookie = header.split(";")[0];
    }
    if (data.revision) state = data;
    return data;
  }
  await post("list", {}, 401);
  await post("login", { key: env.SHOP_ADMIN_KEY });
  assert.ok(state.products.length > 0);
  const product = {
    categoryId: state.categories[0].id,
    en: "Test fish",
    quantity: 3,
    price: 125,
    unit: "pair",
    available: true,
    upload:
      "data:image/webp;base64," +
      readFileSync("public/assets/products/guppy.webp").toString("base64"),
  };
  await post("category", { id: randomUUID(), en: "Unknown" }, 404);
  await post("customer", { en: "Invalid", phone: "12345oops6789" }, 400);
  await post("product", { ...product, quantity: -1 }, 400);
  await post("product", product);
  const p = state.products[0];
  assert.equal((await fetch(base + p.images[0])).status, 200);
  await post("product", { ...product, id: p.id });
  assert.equal(state.products[0].images.length, 2);
  for (let i = 0; i < 40; i++) {
    await post("product", {
      ...product,
      id: p.id,
      upload: null,
      price: 125 + i,
    });
    assert.equal(state.products[0].price, 125 + i);
  }
  await post("category", { revision: "obsolete", en: "stale" }, 409);
  const req = {
    id: randomUUID(),
    items: { [p.id]: 2 },
    destination: "Test",
    phone: "9000000000",
  };
  await post("request", req, 200, true);
  await post("request", req, 200, true);
  await post("list");
  assert.equal(state.orders.length, 1);
  const update = {
    id: req.id,
    status: 1,
    amount: 300,
    paid: true,
    shipping: 50,
  };
  await post("update", { ...update, paid: "false" }, 400);
  await post("update", {
    ...update,
    paid: false,
    payment: "https://buy.stripe.com/example",
  });
  assert.equal(
    (await post("track", { id: req.id }, 200, true)).payment,
    "https://buy.stripe.com/example",
  );
  await post("update", update);
  await post("update", { ...update, status: 2 });
  assert.equal(state.products[0].quantity, 1);
  await post("request", { ...req, id: randomUUID() }, 409, true);
  const record = await post("track", { id: req.id }, 200, true);
  assert.equal(record.payment, "");
  assert.ok(record.paidAt && !record.customer && !record.allocated);
  await post("update", { ...update, status: 5, refunded: true });
  await post("update", { ...update, status: 5, refunded: true });
  assert.equal(state.products[0].quantity, 3);
  assert.ok(state.orders[0].refundedAt);
  await post("update", {
    id: req.id,
    status: 5,
    amount: 300,
    tracking: "Archived",
  });
  assert.ok(state.orders[0].refundedAt && state.orders[0].paidAt);
  assert.equal(state.products[0].quantity, 3);
  await post("delete", { kind: "product", id: p.id });
  assert.equal(state.orders[0].names[p.id], product.en);
  for (let i = 0; i < 17; i++)
    await post("request", { ...req, id: randomUUID() }, 400, true);
  await post("request", { ...req, id: randomUUID() }, 429, true);
  await post("logout");
  await post("list", {}, 401);
  await post("login", { key: env.SHOP_ADMIN_KEY });
  assert.match(
    execFileSync(process.execPath, ["scripts/backup.mjs"], {
      env,
      encoding: "utf8",
    }),
    /Verified/,
  );
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const file = process
    .getBuiltinModule("node:fs")
    .readdirSync(env.BACKUP_DIR)
    .find((n) => n.endsWith(".sqlite"));
  const copy = new DatabaseSync(join(env.BACKUP_DIR, file), { readOnly: true });
  try {
    assert.equal(copy.prepare("select count(*) as n from sessions").get().n, 0);
    assert.equal(copy.prepare("select count(*) as n from limits").get().n, 0);
    assert.equal(copy.prepare("select count(*) as n from requests").get().n, 1);
  } finally {
    copy.close();
  }
  await post("logout");
});

test("Setup preserves an existing owner key", () => {
  const cwd = mkdtempSync(join(tmpdir(), "mfh-setup-"));
  const script = join(process.cwd(), "scripts/setup.mjs");
  const run = () =>
    execFileSync(process.execPath, [script], {
      cwd,
      env: { ...process.env, SHOP_ADMIN_KEY: "" },
    });
  const env = join(cwd, ".env.local");
  const { copyFileSync } = process.getBuiltinModule("node:fs");
  copyFileSync(".env.example", join(cwd, ".env.example"));
  run();
  const first = readFileSync(env, "utf8");
  assert.match(first, /SHOP_ADMIN_KEY=[a-f0-9]{64}/);
  run();
  assert.equal(readFileSync(env, "utf8"), first);
});
