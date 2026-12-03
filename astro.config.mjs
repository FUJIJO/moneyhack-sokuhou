import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { externalLinks } from "./src/integrations/external-links.mjs";

export default defineConfig({
  site: "https://ordinary-rich-invest.com",
  trailingSlash: "always",
  output: "static",
  integrations: [externalLinks(), sitemap()],
});
