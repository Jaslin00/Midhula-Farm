import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync, chmodSync } from "node:fs";
import { resolve, join } from "node:path";
const path = resolve(process.env.BACKUP_DIR || "backups");
const publicDir = resolve("public");
if (path === publicDir || path.startsWith(publicDir + "/"))
  throw Error("Choose a private backup directory");
process.umask(0o077);
mkdirSync(path, { recursive: true, mode: 0o700 });
const src = new DatabaseSync(process.env.SHOP_DB || "farm.sqlite", {
  readOnly: true,
});
const file = join(
  path,
  "farm-" + new Date().toISOString().replaceAll(":", "-") + ".sqlite",
);
await backup(src, file);
src.close();
chmodSync(file, 0o600);
const copy = new DatabaseSync(file);
copy.exec("DELETE FROM sessions");
if (copy.prepare("PRAGMA integrity_check").get().integrity_check !== "ok")
  throw Error("Backup failed integrity check");
copy.close();
console.log("Verified", file);
