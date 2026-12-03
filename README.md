# マネーハック速報（ordinary-rich-invest.com）

Astro の静的サイト。GitHub に push すると Vercel が自動でデプロイします。

## 記事の追加
1. 記事の Markdown（`YYYY-MM-DD_slug_ja.md`）を `raw-articles/` に置く（Git管理外）か、直接 `src/content/articles/` に置く。
2. `npm run sync-articles [元フォルダ]` で、編集メモの削除・H1とPR行の除去・`[A8_LINK:名前]` の展開を行って `src/content/articles/` にコピー。
3. `npm run build` で確認し、`src/content/articles/` を push。

`[A8_LINK:…]` は `scripts/expand-a8-links.mjs` の CATALOG にある名前だけが広告リンク（rel="nofollow sponsored"）になります。公式リンクのみの項目は通常リンク、未登録の名前はテキストのままです。

## ローカル
```
npm install
npm run dev
npm run build
```
