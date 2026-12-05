import { getCollection, type CollectionEntry } from "astro:content";

export const SITE_NAME = "マネーハック速報";
export const SITE_TAGLINE = "ズボラパパのマネーハック術｜投資・節約・副業を、忙しい人向けにやさしく整理";
export const SITE_DESCRIPTION =
  "投資・節約・副業のお金の話を、忙しいパパでも続けられる形で整理するブログ。公式情報を確認して、確認日つきで書いています。";
export const SITE_URL = "https://ordinary-rich-invest.com";
export const AUTHOR = "たける";

export type Article = CollectionEntry<"articles">;

export const CATEGORIES = [
  {
    value: "investing",
    label: "投資・資産運用",
    navLabel: "投資",
    teaser: "長く続けやすい、手間の少ない考え方。",
    description: "長く続けやすい投資・資産運用の考え方を、忙しい人向けに整理します。",
  },
  {
    value: "saving",
    label: "節約・固定費",
    navLabel: "節約",
    teaser: "固定費や仕組みを一度見直して、あとはほったらかし。",
    description: "固定費や日常の支出を、一度見直してあとはほったらかしにできる形でまとめます。",
  },
  {
    value: "side-job",
    label: "副業",
    navLabel: "副業",
    teaser: "家庭の時間を削らずに、小さく始める方法。",
    description: "家庭の時間を削らずに、小さく始める副業の方法を紹介します。",
  },
  {
    value: "credit-card",
    label: "クレジットカード・ポイ活",
    navLabel: "クレカ・ポイ活",
    teaser: "ポイントや年会費を確認して、得する使い方を整理。",
    description: "クレジットカードやポイント活用を、手数料や条件を確認しながら整理します。",
  },
  {
    value: "career",
    label: "転職・キャリア",
    navLabel: "転職",
    teaser: "転職や在宅ワークを、現実的な目線で考える。",
    description: "転職や在宅ワークなど、キャリアの選択肢を現実的な目線でまとめます。",
  },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];
export const DEFAULT_CATEGORY: CategoryValue = "investing";

const CATEGORY_VALUES = new Set<string>(CATEGORIES.map((c) => c.value));

export function isCategoryValue(value: unknown): value is CategoryValue {
  return typeof value === "string" && CATEGORY_VALUES.has(value);
}

export function getCategory(entry: Article): CategoryValue {
  return isCategoryValue(entry.data.category) ? entry.data.category : DEFAULT_CATEGORY;
}

export function getCategoryMeta(value: CategoryValue) {
  return CATEGORIES.find((c) => c.value === value)!;
}

export const categoryPath = (value: CategoryValue) => `/category/${value}/`;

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

/** Frontmatter `updated` (YYYY-MM-DD), if the article has one. */
export function getUpdatedIso(e: Article): string | undefined {
  const u = e.data.updated as Date | undefined;
  if (!u || Number.isNaN(u.getTime())) return undefined;
  return u.toISOString().slice(0, 10);
}

/** Date used for dateModified: `updated` if present, else the publish date. */
export const getModifiedIso = (e: Article) => getUpdatedIso(e) ?? getDateIso(e);

export const articleOgPath = (e: Article) => `/og/${getSlug(e)}.png`;
export const DEFAULT_OG_PATH = "/og/default.png";
export const LOGO_PATH = "/og/logo.png";
export const TWITTER_SITE = "@takeru_invest";

export function formatDate(iso?: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

export async function getArticles(): Promise<Article[]> {
  const all = await getCollection("articles");
  return all.sort((a, b) => (getDateIso(b) ?? "").localeCompare(getDateIso(a) ?? ""));
}

export async function getArticlesByCategory(value: CategoryValue): Promise<Article[]> {
  const all = await getArticles();
  return all.filter((e) => getCategory(e) === value);
}

/** Same category first, then other articles by date. Excludes the current article. */
export function relatedArticles(current: Article, all: Article[], limit = 4): Article[] {
  const slug = getSlug(current);
  const category = getCategory(current);
  const others = all.filter((entry) => getSlug(entry) !== slug);
  const same = others.filter((entry) => getCategory(entry) === category);
  const rest = others.filter((entry) => getCategory(entry) !== category);
  return [...same, ...rest].slice(0, limit);
}

/** Newest articles, excluding the current one. */
export function latestArticles(current: Article, all: Article[], limit = 4): Article[] {
  const slug = getSlug(current);
  return all.filter((entry) => getSlug(entry) !== slug).slice(0, limit);
}

