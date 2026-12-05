#!/usr/bin/env node
/**
 * Pipeline: Markdown from the content bot -> src/content/articles
 * Usage: node scripts/sync-articles.mjs [sourceDir]   (default: $ARTICLE_SRC or ./raw-articles)
 * Only files named YYYY-MM-DD_slug_ja.md are copied. Editor memo is stripped, A8 placeholders expanded.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanArticle, expandA8Links } from "./expand-a8-links.mjs";
import { rewriteInternalLinksInDir } from "./rewrite-internal-links.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] ?? process.env.ARTICLE_SRC ?? path.join(here, "../raw-articles"));
const dest = path.resolve(here, "../src/content/articles");
await fs.mkdir(dest, { recursive: true });
let n = 0;
for (const file of await fs.readdir(src)) {
  if (!/^\d{4}-\d{2}-\d{2}_.+_ja\.md$/.test(file)) continue;
  const text = await fs.readFile(path.join(src, file), "utf8");
  await fs.writeFile(path.join(dest, file), expandA8Links(cleanArticle(text)));
  n++;
  console.log("synced", file);
}
await rewriteInternalLinksInDir(dest);
console.log(`${n} article(s) synced from ${src}`);
