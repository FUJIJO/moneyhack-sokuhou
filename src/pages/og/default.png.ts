import type { APIRoute } from "astro";
import { renderDefaultOg } from "../../lib/og";
import { SITE_TAGLINE } from "../../lib/site";

export const GET: APIRoute = async () =>
  new Response(await renderDefaultOg(SITE_TAGLINE), { headers: { "Content-Type": "image/png" } });
