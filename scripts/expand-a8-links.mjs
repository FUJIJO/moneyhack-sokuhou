#!/usr/bin/env node
/**
 * Replace [A8_LINK:Name] placeholders.
 * - Partnered A8 programs (registered to マネーハック速報) -> sponsored affiliate link (+ pixel).
 * - Official-only entries -> plain link, no sponsored/affiliate labelling.
 * - Anything unknown -> plain text (never a fake affiliate link).
 * Safe to run repeatedly.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rewriteInternalLinksInDir } from "./rewrite-internal-links.mjs";

const XSERVER_HREF = "https://px.a8.net/svt/ejp?a8mat=4B880V+9SGMWI+CO4+609HU";
const XSERVER_PIXEL = "https://www14.a8.net/0.gif?a8mat=4B880V+9SGMWI+CO4+609HU";
const TSUTAEKATA_HREF = "https://px.a8.net/svt/ejp?a8mat=4BISVF+UD4MQ+4K7E+BX3J6";
const TSUTAEKATA_PIXEL = "https://www11.a8.net/0.gif?a8mat=4BISVF+UD4MQ+4K7E+BX3J6";
const MF_KAKUTEI_HREF = "https://px.a8.net/svt/ejp?a8mat=4BISVF+52S3HU+4JGQ+BX3J6";
const MF_KAKUTEI_PIXEL = "https://www19.a8.net/0.gif?a8mat=4BISVF+52S3HU+4JGQ+BX3J6";

const CATALOG = {
  "value ai writer": { href: "https://www.value-domain.com/value-aiwriter/", official: true },
  catchy: { href: "https://lp.ai-copywriter.jp/", official: true },
  "エックスサーバー": { href: XSERVER_HREF, pixel: XSERVER_PIXEL },
  xserver: { href: XSERVER_HREF, pixel: XSERVER_PIXEL },
  "ワラウ": { href: "https://px.a8.net/svt/ejp?a8mat=4BIINT+A079RM+3ZZC+HV7V6", pixel: "https://www15.a8.net/0.gif?a8mat=4BIINT+A079RM+3ZZC+HV7V6" },
  "マクロミル": { href: "https://px.a8.net/svt/ejp?a8mat=4B1QDT+DN6MUQ+2WL0+COBGY", pixel: "https://www16.a8.net/0.gif?a8mat=4B1QDT+DN6MUQ+2WL0+COBGY" },
  "ファンくる": { href: "https://px.a8.net/svt/ejp?a8mat=4AV10J+1MCI2A+1ORI+15OK2A", pixel: "https://www16.a8.net/0.gif?a8mat=4AV10J+1MCI2A+1ORI+15OK2A" },
  "ハンドメイドチャンネル": { href: "https://px.a8.net/svt/ejp?a8mat=4BILSV+FCIA5U+4V0U+C1TAA", pixel: "https://www17.a8.net/0.gif?a8mat=4BILSV+FCIA5U+4V0U+C1TAA" },
  "ブログライター体験募集": { href: "https://px.a8.net/svt/ejp?a8mat=4BILSV+FCIA5U+4V0U+C1TAA", pixel: "https://www17.a8.net/0.gif?a8mat=4BILSV+FCIA5U+4V0U+C1TAA" },
  "伝え方コミュニケーション検定": { href: TSUTAEKATA_HREF, pixel: TSUTAEKATA_PIXEL },
  "伝え方コミュニケーション検定・初級": { href: TSUTAEKATA_HREF, pixel: TSUTAEKATA_PIXEL },
  "マネーフォワード クラウド確定申告": { href: MF_KAKUTEI_HREF, pixel: MF_KAKUTEI_PIXEL },
  "マネーフォワードクラウド確定申告": { href: MF_KAKUTEI_HREF, pixel: MF_KAKUTEI_PIXEL },
  "松井証券": { href: "https://px.a8.net/svt/ejp?a8mat=4AZJGA+CDXOVM+3XCC+686ZM", pixel: "https://www15.a8.net/0.gif?a8mat=4AZJGA+CDXOVM+3XCC+686ZM" },
};

const PATTERN = /\[A8_LINK:([^\]]+)\]/g;
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function expandA8Links(markdown) {
  return markdown.replace(PATTERN, (_, raw) => {
    const name = String(raw).trim();
    const entry = CATALOG[name.toLowerCase()];
    if (!entry) return esc(name); // unknown: plain text
    const label = esc(name);
    if (entry.official) return `<a href="${entry.href}" rel="noopener" target="_blank">${label}</a>`;
    const a = `<a href="${entry.href}" data-affiliate="true" rel="nofollow sponsored noopener" target="_blank">${label}</a>`;
    return entry.pixel ? `${a}<img border="0" width="1" height="1" src="${entry.pixel}" alt="">` : a;
  });
}

/** Remove the trailing editor-memo block, the duplicate H1 and the leading PR line (the layout adds both). */
export function cleanArticle(markdown) {
  let out = markdown;
  const memo = out.search(/<!--\s*編集メモ/);
  if (memo !== -1) out = out.slice(0, memo).trimEnd() + "\n";
  const fm = out.match(/^---\n[\s\S]*?\n---\n/);
  if (fm) {
    let body = out.slice(fm[0].length);
    body = body.replace(/^\s*※本記事には[^\n]*\n/, "\n");
    body = body.replace(/^\s*# [^\n]*\n/, "\n");
    out = fm[0] + body.replace(/^\s+/, "\n");
  }
  return out;
}

async function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const targetDir = process.argv[2] ?? path.resolve(here, "../src/content/articles");
  let changed = 0;
  for (const file of await fs.readdir(targetDir).catch(() => [])) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const full = path.join(targetDir, file);
    const original = await fs.readFile(full, "utf8");
    const next = expandA8Links(original);
    if (next !== original) { await fs.writeFile(full, next); changed++; console.log(`expanded A8 placeholders in ${file}`); }
  }
  console.log(`A8 link expansion complete (${changed} file(s) updated)`);
  await rewriteInternalLinksInDir(targetDir);
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) await main();
