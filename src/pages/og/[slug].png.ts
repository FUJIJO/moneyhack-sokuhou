import type { APIRoute } from "astro";
import { renderArticleOg } from "../../lib/og";
import { getArticles, getCategory, getCategoryMeta, getSlug, getTitle } from "../../lib/site";

export async function getStaticPaths() {
  const articles = await getArticles();
  return articles.map((entry) => ({
    params: { slug: getSlug(entry) },
    props: { title: getTitle(entry), category: getCategoryMeta(getCategory(entry)).label },
  }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderArticleOg(props.title as string, props.category as string), {
    headers: { "Content-Type": "image/png" },
  });
