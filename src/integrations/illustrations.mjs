// Build-time integration: inserts the per-article AI illustration into the generated article HTML.
//   image : public/images/illustrations/<slug>.webp          (1200x675 webp, < 200KB)
//   alt   : src/data/illustration-alt/<slug>.txt             (optional, 1 line of Japanese; default = "<h1>のイメージイラスト")
// Placement: right before the first <h2> inside <div class="prose"> (= after the intro).
// If there is no .webp for a slug, nothing is inserted. Article Markdown is never modified.
import { readdir, readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ARTICLE_ROOTS = ["ja/articles", "articles"]; // AI site: ja/articles/<slug>/, moneyhack: articles/<slug>/
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const exists = (p) => access(p).then(() => true, () => false);

export function illustrations() {
  return {
    name: "illustrations",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const cwd = process.cwd();
        let count = 0;
        for (const rootRel of ARTICLE_ROOTS) {
          const root = join(dist, rootRel);
          if (!(await exists(root))) continue;
          for (const ent of await readdir(root, { withFileTypes: true })) {
            if (!ent.isDirectory()) continue;
            const slug = ent.name;
            if (!(await exists(join(cwd, "public/images/illustrations", `${slug}.webp`)))) continue;
            const file = join(root, slug, "index.html");
            if (!(await exists(file))) continue;
            let html = await readFile(file, "utf8");
            if (html.includes('class="article-illustration"')) continue;
            const proseAt = html.search(/<div class="prose"/);
            if (proseAt < 0) continue;
            let alt = `${(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? slug).replace(/<[^>]+>/g, "")}のイメージイラスト`;
            alt = esc(alt);
            try {
              const txt = (await readFile(join(cwd, "src/data/illustration-alt", `${slug}.txt`), "utf8")).trim();
              if (txt) alt = esc(txt);
            } catch {}
            const fig =
              `<figure class="article-illustration"><img src="/images/illustrations/${slug}.webp" alt="${alt}" width="1200" height="675" loading="lazy" decoding="async"></figure>`;
            let at = html.indexOf("<h2", proseAt);
            if (at < 0) {
              const p = html.indexOf("</p>", proseAt);
              at = p < 0 ? -1 : p + 4;
            }
            if (at < 0) continue;
            html = html.slice(0, at) + fig + html.slice(at);
            await writeFile(file, html);
            count++;
          }
        }
        logger.info(`illustrations: inserted into ${count} article page(s)`);
      },
    },
  };
}
