import { DatabaseSync, backup } from "node:sqlite";
import {
  mkdirSync,
  chmodSync,
  renameSync,
  realpathSync,
  unlinkSync,
} from "node:fs";
import { resolve, join, relative, isAbsolute, sep } from "node:path";
import { randomUUID } from "node:crypto";
process.umask(0o077);
const dir = resolve(process.env.BACKUP_DIR || "backups");
function privateDir(path) {
  const rel = relative(realpathSync("public"), path);
  if (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep))
    throw Error("Backups must be outside public");
}
privateDir(dir);
mkdirSync(dir, { recursive: true, mode: 0o700 });
privateDir(realpathSync(dir));
const file = join(
  dir,
  "farm-" +
    new Date().toISOString().replaceAll(":", "-") +
    "-" +
    randomUUID().slice(0, 8) +
    ".sqlite",
);
const pending = file + ".partial";
const db = new DatabaseSync(process.env.SHOP_DB || "farm.sqlite", {
  readOnly: true,
});
try {
  await backup(db, pending);
  chmodSync(pending, 0o600);
  const copy = new DatabaseSync(pending);
  try {
    copy.exec(
      "PRAGMA journal_mode=DELETE;PRAGMA secure_delete=ON; DELETE FROM sessions; DELETE FROM limits; VACUUM",
    );
    if (copy.prepare("pragma integrity_check").get().integrity_check !== "ok")
      throw Error("Invalid backup");
  } finally {
    copy.close();
  }
  renameSync(pending, file);
  console.log("Verified", file);
} catch (err) {
  try {
    unlinkSync(pending);
  } catch {}
  throw err;
} finally {
  db.close();
}
