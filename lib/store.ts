import { PRODUCTS } from "@/data/products";
import { Catalog, Customer, Order, productImage } from "./shop";
import { createHash, randomUUID } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { get, head, put, BlobNotFoundError } from "@vercel/blob";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

function openDatabase(path: string) {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as {
    DatabaseSync: new (path: string) => {
      readonly isTransaction: boolean;
      exec: (sql: string) => void;
      close: () => void;
      prepare: (sql: string) => {
        get: (...args: string[]) => Record<string, string> | undefined;
        all: (...args: string[]) => Record<string, string>[];
        run: (...args: string[]) => void;
      };
    };
  };
  const db = new DatabaseSync(path);
  try {
    db.exec(
      "PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS inventory (id TEXT PRIMARY KEY, data TEXT); CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, data TEXT)",
    );
    db.exec(
      "CREATE TABLE IF NOT EXISTS settings(id TEXT PRIMARY KEY,data TEXT);CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,expires INTEGER);CREATE TABLE IF NOT EXISTS pictures(id TEXT PRIMARY KEY,data TEXT)",
    );
    db.exec(
      "CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, hits INTEGER, expiry INTEGER); CREATE TABLE IF NOT EXISTS activity (event TEXT,time TEXT)",
    );
    return db;
  } catch (e) {
    db.close();
    throw e;
  }
}
type DB = ReturnType<typeof openDatabase>;
const objectName = "shop/v2.sqlite";

// The demo uses a private, version-checked snapshot. Never share a writable
// SQLite file across concurrent serverless requests or fall back to /tmp alone.
export async function database(writable = false) {
  if (process.env.VERCEL_ENV !== "production")
    return openDatabase(process.env.SHOP_DB || "farm.sqlite");

  // Capture the API's canonical ETag before reading. A concurrent update
  // between head and put will reject the write, even if it precedes get.
  const version = writable
    ? await head(objectName).catch((error) => {
        if (error instanceof BlobNotFoundError) return null;
        throw error;
      })
    : null;
  const source = await get(objectName, { access: "private", useCache: false });
  if ((source && source.statusCode !== 200) || (version && (!source || !version.etag)))
    throw new Error("Missing shop snapshot version");
  const dir = await mkdtemp(join(tmpdir(), "farm-"));
  const path = join(dir, "db.sqlite");
  const cleanup = () => rm(dir, { recursive: true, force: true });
  try {
    if (source) {
      const bytes = await new Response(source.stream).arrayBuffer();
      if (!bytes.byteLength) throw new Error("Empty shop snapshot");
      await writeFile(path, new Uint8Array(bytes), { mode: 0o600 });
    }
    const db = openDatabase(path);
    return {
      prepare: db.prepare.bind(db),
      exec: db.exec.bind(db),
      get isTransaction() { return db.isTransaction; },
      async close() {
        try {
          let dirty = false;
          try {
            // Validation failures may return with an uncommitted transaction.
            if (db.isTransaction) db.exec("ROLLBACK");
            dirty = Number(db.prepare("SELECT total_changes() AS n").get()?.n) > 0;
          } finally {
            // Closing the only handle checkpoints the SQLite write-ahead log.
            db.close();
          }
          if (dirty) {
            if (!writable) throw new Error("Read-only shop snapshot");
            await put(objectName, await readFile(path), {
              access: "private",
              addRandomSuffix: false,
              contentType: "application/octet-stream",
              ...(version ? { ifMatch: version.etag, allowOverwrite: true }
                         : { allowOverwrite: false }),
            });
          }
        } finally {
          await cleanup();
        }
      },
    };
  } catch (error) {
    await cleanup();
    throw error;
  }
}
export function throttled(db: DB, req: Request, action: string) {
  const limits: Record<string, number> = { login: 10, request: 20, track: 120 };
  if (!Object.hasOwn(limits, action)) return false;
  // Use a client identifier only if a trusted proxy overwrites this header.
  const ip =
    process.env.TRUST_PROXY === "1"
      ? req.headers.get("x-real-ip") || "shared"
      : "shared";
  const bucket = digest(action + ":" + ip);
  db.exec("DELETE FROM limits WHERE expiry<=unixepoch()");
  const row = db
    .prepare(
      "INSERT INTO limits VALUES (?,1,unixepoch()+300) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits",
    )
    .get(bucket);
  return Number(row?.hits) > limits[action];
}
function defaults(): Catalog {
  return {
    products: PRODUCTS.map((p, i) => ({ ...p, images: [productImage(i)] })),
    categories: ["Guppies", "Platies", "Shrimps", "Cichlids", "Crayfish"].map(
      (name) => ({ id: name.toLowerCase(), name: { en: name, ml: name } }),
    ),
    content: {},
  };
}
export function catalog(db: DB): Catalog {
  const saved = db
    .prepare("SELECT data FROM settings WHERE id='catalog'")
    .get();
  if (saved) return JSON.parse(saved.data);
  const data = defaults();
  for (const row of db.prepare("SELECT * FROM inventory").all()) {
    const p = data.products.find((p) => p.id === row.id);
    if (p) {
      const stock = JSON.parse(row.data);
      p.price = stock.price;
      p.inStock = stock.available;
    }
  }
  return data;
}
export const storefront = cache(async function storefront() {
  if (!process.env.SHOP_ADMIN_KEY) return defaults();
  const db = await database();
  try {
    return catalog(db);
  } finally {
    await db.close();
  }
});
export function snapshot(db: DB, requestId?: string) {
  const customers: Customer[] = JSON.parse(
    db.prepare("SELECT data FROM settings WHERE id='customers'").get()?.data ||
      "[]",
  );
  const orders: Order[] = (
    requestId !== undefined
      ? db.prepare("SELECT data FROM requests WHERE id=?").all(requestId)
      : db.prepare("SELECT data FROM requests ORDER BY rowid DESC").all()
  ).map((r) => JSON.parse(r.data));
  const revision =
    db.prepare("SELECT data FROM settings WHERE id='revision'").get()?.data ||
    "initial";
  const recent =
    requestId === undefined
      ? db
          .prepare(
            "SELECT event,time FROM activity ORDER BY rowid DESC LIMIT 12",
          )
          .all()
          .map((r) => ({ event: r.event, time: r.time }))
      : [];
  return { ...catalog(db), customers, orders, revision, recent };
}
export function save(db: DB, id: string, value: string) {
  db.prepare("INSERT OR REPLACE INTO settings VALUES (?,?)").run(id, value);
}
export function commit(db: DB) {
  save(db, "revision", randomUUID());
  db.exec("COMMIT");
}
function digest(token: string) {
  return createHash("sha256")
    .update(token + process.env.SHOP_ADMIN_KEY)
    .digest("hex");
}
export async function authorized(db: DB) {
  return !!db
    .prepare("SELECT id FROM sessions WHERE id=? AND expires>unixepoch()")
    .get(digest((await cookies()).get("farm_session")?.value || ""));
}
export async function session(db: DB, login: boolean, secure: boolean) {
  db.prepare("DELETE FROM sessions WHERE id=? OR expires<=unixepoch()").run(
    digest((await cookies()).get("farm_session")?.value || ""),
  );
  const token = login ? randomUUID() : "";
  if (login)
    db.prepare("INSERT INTO sessions VALUES (?,unixepoch()+28800)").run(
      digest(token),
    );
  (await cookies()).set("farm_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure,
    path: "/",
    maxAge: login ? 28800 : 0,
  });
}
