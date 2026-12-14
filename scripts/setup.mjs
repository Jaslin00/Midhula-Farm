import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { parseEnv } from "node:util";
const path = ".env.local";
const original = existsSync(path)
  ? readFileSync(path, "utf8")
  : readFileSync(".env.example", "utf8");
if (!parseEnv(original).SHOP_ADMIN_KEY && !process.env.SHOP_ADMIN_KEY) {
  const updated =
    original.replace(/^\s*SHOP_ADMIN_KEY\s*=.*$/gm, "").trimEnd() +
    "\nSHOP_ADMIN_KEY=" +
    randomBytes(32).toString("hex") +
    "\n";
  writeFileSync(path, updated, { mode: 0o600 });
  chmodSync(path, 0o600);
  console.log(
    "Owner access created. Read SHOP_ADMIN_KEY in .env.local. Keep this file private.",
  );
} else console.log("Owner access already configured. Existing key preserved.");
