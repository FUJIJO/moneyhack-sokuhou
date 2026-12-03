import { getCollection, type CollectionEntry } from "astro:content";

export const SITE_NAME = "マネーハック速報";
export const SITE_TAGLINE = "ズボラパパのマネーハック術｜投資・節約・副業を、忙しい人向けにやさしく整理";
export const SITE_DESCRIPTION =
  "投資・節約・副業のお金の話を、忙しいパパでも続けられる形で整理するブログ。公式情報を確認して、確認日つきで書いています。";
export const SITE_URL = "https://ordinary-rich-invest.com";
export const AUTHOR = "たける";

export type Article = CollectionEntry<"articles">;

function fileBase(entry: Article): string {
  const p = (entry.filePath || entry.id).replace(/\\/g, "/").split("/").pop() ?? entry.id;
  return p.replace(/\.(md|mdx)$/i, "");
}

export function parseName(entry: Article): { date?: string; slug: string } {
  const base = fileBase(entry);
  const m = base.match(/^(\d{4}-\d{2}-\d{2})_(.+?)(?:_ja)?$/);
  if (m) return { date: m[1], slug: m[2] };
  return { slug: base.replace(/_ja$/, "") };
}

export const getSlug = (e: Article) => e.data.slug ?? parseName(e).slug;
export const getTitle = (e: Article) => e.data.seo_title || e.data.title || getSlug(e);
export const getDescription = (e: Article) => e.data.meta_description || e.data.description || "";
export const articlePath = (e: Article) => `/articles/${getSlug(e)}/`;

export function getDateIso(e: Article): string | undefined {
  const fromFile = parseName(e).date;
  if (fromFile) return fromFile;
  const d = e.data.date ?? e.data.pubDate;
  return d ? d.toISOString().slice(0, 10) : undefined;
}

export function formatDate(iso?: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export async function getArticles(): Promise<Article[]> {
  const all = await getCollection("articles");
  return all.sort((a, b) => (getDateIso(b) ?? "").localeCompare(getDateIso(a) ?? ""));
}
