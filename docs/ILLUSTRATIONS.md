# 記事イラスト（キャラクター入り）と記事トップ画像

## 仕組み
- **記事トップのタイトル画像**: `/og/<slug>.png`（OGP画像）を記事ページ冒頭に自動表示。何もしなくてよい。
- **各H2見出しの直下のイラスト**: `illustrations-b64/<slug>.b64` を置くだけ。
  - ビルド前（`prebuild`/`predev`）に `scripts/decode-illustrations.mjs` が
    `public/images/illustrations/<slug>/<n>.webp` と代替テキスト（`src/data/illustration-alt/<slug>/<n>.txt`）を復元する（どちらもgit管理外）。
  - ビルド後に `src/integrations/illustrations.mjs` が、記事本文の **n番目のH2の直後** に
    `<figure class="article-illustration"><img loading="lazy" width="1200" height="675" ...></figure>` を差し込む。
  - 記事Markdownの編集は不要。`<n>.webp` が無いH2には何も出ない（スキップ）。
- GitHubにはバイナリをテキストとして送れないため、webpをbase64化したテキストをコミットする。

## バンドルファイルの形式
`illustrations-b64/<slug>.b64`（1記事1ファイル、全イラストが入る）:
```
#1
ALT: 日本語の代替テキスト
<base64 of 1200x675 webp ...>
#2
ALT: ...
<base64 ...>
```
- `#<n>` の **n = その記事本文の「`## ` で始まる見出し（H2）を上から数えた番号（1始まり）」**。
  スキップしたH2（まとめ・FAQなど）も数に入れる。コードブロック内の `##` は数えない。
- 旧形式（`#n` 行なしで `ALT:` から始まる単一画像）は n=1 として読み込まれる（後方互換）。
- 画像の枚数がH2の数を超える番号は警告が出て無視される。

## どのH2に画像を付けるか（両サイト共通のルール）
全H2に1枚ずつ付ける。**ただし次のH2は付けない**（スキップ）:
- 「よくある質問」「FAQ」
- 最後の「まとめ」（タイトルが「まとめ」で始まるもの）
- 「あわせて読みたい」
- 「メリット・デメリットまとめ」「5項目をまとめたチェック表」など“まとめ表”系
- 「（PR）」付きの広告セクション
「結論」「比較表」「メリット・デメリット」は付ける。シーンは見出しごとに変え、同じ構図を繰り返さない。

## 新しい記事ごとの手順
1. 記事のH2を数え、上のルールで画像を付ける番号 n の一覧を決める。
2. 各 n ごとに GenerateImage（16:9、参照画像2枚）で生成 → 目視確認（キャラが同じ・文字/数字/¥/ロゴなし）。
   プロンプトは `STYLE-GUIDE.md`（ボックスの character フォルダ）のテンプレート。
3. マニフェスト `manifest.json` を作る: `[{"n":1,"image":"<生成画像>","alt":"<日本語alt>"}, {"n":2,...}]`
4. `python3 /cursor/stores/store-8e8fb3eb-ecd1-471c-802d-8e45a196b81a/character/make_illustration_b64.py <slug> <出力ディレクトリ> manifest.json`
   （各画像を1200x675・約120KB以下のwebpにして `<出力ディレクトリ>/<slug>.b64` を作る）
5. `illustrations-b64/<slug>.b64` を記事と同じコミット（またはその直後）でpush。
   バンドルは1MB前後あるので、記事mdとは別のpush_filesにすると安全（`$file:` は1回4つまで）。
既存記事のイラストを作り直す場合も、同じバンドルを上書きpushする。
