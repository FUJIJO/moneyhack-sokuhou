#!/usr/bin/env node
/**
 * Rewrite filename-style internal links in Markdown articles to public URLs.
 *
 * Matches links like:
 *   /2026-12-05-0630_notion-ai-ryoukin-credit-2026_ja
 *   /2026-12-04_ai-fukugyou-blog-hajimekata_ja.md
 *   2026-12-05-1230_copilot-ryoukin-kojin-personal-premium_ja
 *
 * If that article exists, rewrite the href to /articles/<slug>/.
 * If it does not, unwrap the link and keep the visible text.
 *
 * Usage:
 *   node scripts/rewrite-internal-links.mjs [articlesDir]
 *
 * Safe to run repeatedly. Also invoked at the end of scripts/expand-a8-links.mjs
 * (and therefore from scripts/sync-articles.mjs during publishing).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ARTICLE_URL_PREFIX = "/articles";

const FILE_STEM_RE =
  /^(\d{4}-\d{2}-\d{2}(?:-\d{4})?_[A-Za-z0-9_-]+?)(?:\.(?:md|mdx))?\/?$/i;

const KNOWN_HOSTS = [
  "ai-tools-affiliate-kappa.vercel.app",
  "ordinary-rich-invest.com",
];

export function slugFromFilename(filename) {
  const base = path.basename(String(filename)).replace(/\.(md|mdx)$/i, "");
  const m = base.match(/^\d{4}-\d{2}-\d{2}(?:-\d{4})?_(.+?)(?:_(?:ja|en))?$/);
  if (m) return m[1];
  return base.replace(/_(?:ja|en)$/, "");
}

function slugFromFrontmatter(text) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return null;
  const m = fm[1].match(/^slug:\s*["']?([A-Za-z0-9_-]+)["']?/m);
  return m ? m[1] : null;
}

/**
 * If href is a filename-style article link, return the filename stem
 * (without .md). Otherwise return null so the href is left alone.
 */
export function filenameStemFromHref(href) {
  if (!href) return null;
  let raw = String(href).trim();
  raw = raw.split("#")[0].split("?")[0].trim();
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) {
    let host = "";
    try {
      host = new URL(raw).host.toLowerCase();
    } catch {
      return null;
    }
    if (!KNOWN_HOSTS.includes(host)) return null;
    raw = new URL(raw).pathname;
  }

  if (raw === ARTICLE_URL_PREFIX || raw.startsWith(`${ARTICLE_URL_PREFIX}/`)) {
    return null;
  }

  const cleaned = raw.replace(/^(?:\.\/|\.\.\/)+/, "").replace(/^\/+/, "");
  const rest = cleaned.replace(/^(?:src\/)?content\/articles\//, "");
  const stemMatch = rest.match(FILE_STEM_RE);
  if (!stemMatch) return null;
  return stemMatch[1];
}

export function rewriteInternalLinks(markdown, slugSet, prefix = ARTICLE_URL_PREFIX) {
  const resolve = (href) => {
    const stem = filenameStemFromHref(href);
    if (!stem) return { kind: "leave" };
    const slug = slugFromFilename(stem);
    if (slugSet.has(slug)) return { kind: "rewrite", url: `${prefix}/${slug}/` };
    return { kind: "drop" };
  };

  let out = markdown;

  // Markdown links: [text](url). Skip images ![text](url).
  out = out.replace(/(^|[^!])\[([^\]]+)\]\(([^)]+)\)/g, (m, pre, text, url) => {
    const r = resolve(url.trim());
    if (r.kind === "leave") return m;
    if (r.kind === "rewrite") return `${pre}[${text}](${r.url})`;
    return `${pre}${text}`;
  });

  // HTML anchors
  out = out.replace(
    /<a\s+([^>]*?)href\s*=\s*(["'])([^"']+)\2([^>]*)>([\s\S]*?)<\/a>/gi,
    (m, pre, q, href, post, text) => {
      const r = resolve(href.trim());
      if (r.kind === "leave") return m;
      if (r.kind === "rewrite") {
        return `<a ${pre}href=${q}${r.url}${q}${post}>${text}</a>`.replace(/<a\s+/, "<a ");
      }
      return text;
    },
  );

  return out;
}

export async function collectSlugSet(targetDir) {
  const slugs = new Set();
  for (const file of await fs.readdir(targetDir).catch(() => [])) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const text = await fs.readFile(path.join(targetDir, file), "utf8");
    const fromFm = slugFromFrontmatter(text);
    if (fromFm) slugs.add(fromFm);
    slugs.add(slugFromFilename(file));
  }
  return slugs;
}

export async function rewriteInternalLinksInDir(targetDir, prefix = ARTICLE_URL_PREFIX) {
  const slugSet = await collectSlugSet(targetDir);
  let changed = 0;
  for (const file of await fs.readdir(targetDir).catch(() => [])) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const full = path.join(targetDir, file);
    const original = await fs.readFile(full, "utf8");
    const next = rewriteInternalLinks(original, slugSet, prefix);
    if (next !== original) {
      await fs.writeFile(full, next);
      changed += 1;
      console.log(`rewrote internal links in ${file}`);
    }
  }
  console.log(
    `Internal link rewrite complete (${changed} file(s) updated, ${slugSet.size} known slug(s))`,
  );
  return { changed, slugs: slugSet.size };
}

async function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const targetDir =
    process.argv[2] ?? path.resolve(here, "../src/content/articles");
  await rewriteInternalLinksInDir(targetDir);
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) await main();
