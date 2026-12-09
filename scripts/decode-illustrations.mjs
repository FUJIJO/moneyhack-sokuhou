#!/usr/bin/env node
/** Recreate illustration binaries from the committed text bundles (binaries cannot be pushed as GitHub text blobs).
 *  illustrations-b64/<slug>.b64 : per image a "#<n>" line (n = 1-based H2 index), an "ALT: ..." line, then base64 of a webp.
 *     A legacy single-image file (no "#n" line, starts with "ALT:") is treated as n=1.
 *  Generates (git-ignored): public/images/illustrations/<slug>/<n>.webp and src/data/illustration-alt/<slug>/<n>.txt
 *  Runs automatically before `npm run build` / `npm run dev` (prebuild / predev). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "illustrations-b64");
const outRoot = path.join(root, "public/images/illustrations");
const altRoot = path.join(root, "src/data/illustration-alt");
if (!fs.existsSync(srcDir)) process.exit(0);
fs.rmSync(outRoot, { recursive: true, force: true });
fs.rmSync(altRoot, { recursive: true, force: true });
let count = 0;
for (const f of fs.readdirSync(srcDir)) {
  if (!f.endsWith(".b64")) continue;
  const slug = f.replace(/\.b64$/, "");
  const lines = fs.readFileSync(path.join(srcDir, f), "utf8").replace(/\r/g, "").split("\n");
  const sections = [];
  let cur = null;
  for (const line of lines) {
    const m = /^#(\d+)\s*$/.exec(line);
    if (m) { cur = { n: Number(m[1]), alt: "", b64: [] }; sections.push(cur); continue; }
    if (!cur) { cur = { n: 1, alt: "", b64: [] }; sections.push(cur); }
    if (/^ALT:/i.test(line)) cur.alt = line.replace(/^ALT:\s*/i, "").trim();
    else if (line.trim()) cur.b64.push(line.trim());
  }
  for (const s of sections) {
    const buf = Buffer.from(s.b64.join(""), "base64");
    if (buf.length < 1000 || buf.slice(0, 4).toString() !== "RIFF") {
      console.error(`decode-illustrations: ${f} #${s.n} is not a valid webp, skipped`);
      continue;
    }
    fs.mkdirSync(path.join(outRoot, slug), { recursive: true });
    fs.writeFileSync(path.join(outRoot, slug, `${s.n}.webp`), buf);
    if (s.alt) {
      fs.mkdirSync(path.join(altRoot, slug), { recursive: true });
      fs.writeFileSync(path.join(altRoot, slug, `${s.n}.txt`), s.alt + "\n");
    }
    count++;
  }
}
console.log(`decode-illustrations: ${count} illustration(s) written`);

// Home header image: header-image-b64/*.b64 -> public/images/<name> (binary cannot be pushed as a GitHub text blob).
const headerSrcDir = path.join(root, "header-image-b64");
const headerOutDir = path.join(root, "public/images");
if (fs.existsSync(headerSrcDir)) {
  fs.mkdirSync(headerOutDir, { recursive: true });
  for (const f of fs.readdirSync(headerSrcDir)) {
    if (!f.endsWith(".b64")) continue;
    const buf = Buffer.from(fs.readFileSync(path.join(headerSrcDir, f), "utf8").replace(/\s+/g, ""), "base64");
    fs.writeFileSync(path.join(headerOutDir, f.replace(/\.b64$/, "")), buf);
    console.log(`decode-illustrations: header image ${f} written (${buf.length} bytes)`);
  }
}
