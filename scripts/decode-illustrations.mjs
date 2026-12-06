#!/usr/bin/env node
/** Recreate illustration binaries from the committed text files (binaries cannot be pushed as GitHub text blobs).
 *  illustrations-b64/<slug>.b64  =  line 1 "ALT: <Japanese alt text>", then the base64 of the 1200x675 webp.
 *  Generates (git-ignored): public/images/illustrations/<slug>.webp and src/data/illustration-alt/<slug>.txt
 *  Runs automatically before `npm run build` / `npm run dev` (prebuild / predev). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "illustrations-b64");
const outDir = path.join(root, "public/images/illustrations");
const altDir = path.join(root, "src/data/illustration-alt");
if (!fs.existsSync(srcDir)) process.exit(0);
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(altDir, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(srcDir)) {
  if (!f.endsWith(".b64")) continue;
  const slug = f.replace(/\.b64$/, "");
  const raw = fs.readFileSync(path.join(srcDir, f), "utf8").replace(/\r/g, "");
  const lines = raw.split("\n");
  let alt = "";
  if (/^ALT:/i.test(lines[0])) alt = lines.shift().replace(/^ALT:\s*/i, "").trim();
  const buf = Buffer.from(lines.join("").replace(/\s+/g, ""), "base64");
  if (buf.length < 1000 || buf.slice(0, 4).toString() !== "RIFF") {
    console.error(`decode-illustrations: ${f} is not a valid webp, skipped`);
    continue;
  }
  fs.writeFileSync(path.join(outDir, `${slug}.webp`), buf);
  if (alt) fs.writeFileSync(path.join(altDir, `${slug}.txt`), alt + "\n");
  n++;
}
console.log(`decode-illustrations: ${n} illustration(s) written`);
