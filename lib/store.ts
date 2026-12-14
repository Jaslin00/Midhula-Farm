import { PRODUCTS } from "@/data/products";
import { Catalog, Customer, Order, productImage } from "./shop";
import { createHash, randomUUID } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
export function database() {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as {
    DatabaseSync: new (path: string) => {
      exec: (sql: string) => void;
      close: () => void;
      prepare: (sql: string) => {
        get: (...args: string[]) => Record<string, string> | undefined;
        all: (...args: string[]) => Record<string, string>[];
        run: (...args: string[]) => void;
      };
    };
  };
  const db = new DatabaseSync(process.env.SHOP_DB || "farm.sqlite");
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
type DB = ReturnType<typeof database>;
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
export const storefront = cache(function storefront() {
  if (!process.env.SHOP_ADMIN_KEY) return defaults();
  const db = database();
  try {
    return catalog(db);
  } finally {
    db.close();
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
