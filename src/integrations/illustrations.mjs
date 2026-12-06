// Build-time integration: inserts the AI illustrations into the generated article HTML, right AFTER the matching <h2>.
//   image : public/images/illustrations/<slug>/<n>.webp   (n = 1-based index of the H2 inside the article body)
//   alt   : src/data/illustration-alt/<slug>/<n>.txt      (default = "<h2 text>のイメージイラスト")
// Both are generated from illustrations-b64/<slug>.b64 by scripts/decode-illustrations.mjs (prebuild).
// H2s without a file get no image (we skip FAQ / まとめ / あわせて読みたい sections). Article Markdown is never modified.
import { readdir, readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ARTICLE_ROOTS = ["ja/articles", "articles"]; // AI site: ja/articles/<slug>/, moneyhack: articles/<slug>/
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const exists = (p) => access(p).then(() => true, () => false);
const stripTags = (s) => s.replace(/<[^>]+>/g, "").trim();

/** index just after the </div> that closes the <div class="prose"> starting at `start` */
function proseEnd(html, start) {
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return m.index;
  }
  return html.length;
}

export function illustrations() {
  return {
    name: "illustrations",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const cwd = process.cwd();
        let pages = 0, images = 0;
        for (const rootRel of ARTICLE_ROOTS) {
          const root = join(dist, rootRel);
          if (!(await exists(root))) continue;
          for (const ent of await readdir(root, { withFileTypes: true })) {
            if (!ent.isDirectory()) continue;
            const slug = ent.name;
            const imgDir = join(cwd, "public/images/illustrations", slug);
            if (!(await exists(imgDir))) continue;
            const have = new Set((await readdir(imgDir)).filter((f) => f.endsWith(".webp")).map((f) => Number(f.replace(".webp", ""))));
            const file = join(root, slug, "index.html");
            if (!(await exists(file))) continue;
            let html = await readFile(file, "utf8");
            if (html.includes('class="article-illustration"')) continue;
            const proseAt = html.search(/<div class="prose"/);
            if (proseAt < 0) continue;
            const end = proseEnd(html, proseAt);
            const body = html.slice(proseAt, end);
            const h2s = [...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)];
            const inserts = [];
            for (let i = 0; i < h2s.length; i++) {
              const n = i + 1;
              if (!have.has(n)) continue;
              let alt = `${stripTags(h2s[i][1])}のイメージイラスト`;
              try {
                const txt = (await readFile(join(cwd, "src/data/illustration-alt", slug, `${n}.txt`), "utf8")).trim();
                if (txt) alt = txt;
              } catch {}
              const fig = `<figure class="article-illustration"><img src="/images/illustrations/${slug}/${n}.webp" alt="${esc(alt)}" width="1200" height="675" loading="lazy" decoding="async"></figure>`;
              inserts.push({ at: proseAt + h2s[i].index + h2s[i][0].length, fig });
            }
            for (const n of have) if (n > h2s.length) logger.warn(`illustrations: ${slug} has image #${n} but only ${h2s.length} H2`);
            if (!inserts.length) continue;
            for (const { at, fig } of inserts.sort((a, b) => b.at - a.at)) html = html.slice(0, at) + fig + html.slice(at);
            await writeFile(file, html);
            pages++; images += inserts.length;
          }
        }
        logger.info(`illustrations: inserted ${images} image(s) into ${pages} article page(s)`);
      },
    },
  };
}
