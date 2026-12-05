import type { APIRoute } from "astro";
import { renderLogo } from "../../lib/og";

export const GET: APIRoute = async () =>
  new Response(await renderLogo(), { headers: { "Content-Type": "image/png" } });
