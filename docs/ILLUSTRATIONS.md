# 記事イラスト（キャラクター入り）と記事トップ画像

## 仕組み
- **記事トップのタイトル画像**: `/og/<slug>.png`（既存のOGP画像）を記事ページの見出し付近に自動表示。何もしなくてよい。
- **記事ごとのイラスト**: `illustrations-b64/<slug>.b64` を置くだけ。ビルド前（`prebuild`）に `scripts/decode-illustrations.mjs` が
  `public/images/illustrations/<slug>.webp` と代替テキスト（`src/data/illustration-alt/<slug>.txt`）を復元し、
  ビルド後に `src/integrations/illustrations.mjs` が **最初のH2の直前（導入文のあと）** に `<figure class="article-illustration">` を差し込む。
  記事Markdown本文は編集不要。ファイルが無い記事には何も表示されない。
- バイナリはGitHubにテキストとして送れないため、webpをbase64化したテキスト（1行目 `ALT: 日本語の代替テキスト`、2行目以降がbase64）をコミットする。

## 新しい記事ごとの手順
1. GenerateImage（16:9、参照画像2枚）でイラスト生成 → 目視確認（キャラが同じ・文字なし）。
2. `python3 /cursor/stores/store-8e8fb3eb-ecd1-471c-802d-8e45a196b81a/character/make_illustration_b64.py <生成画像> <slug> "<日本語alt>" <出力ディレクトリ>`
3. 生成された `<出力ディレクトリ>/<slug>.b64` を `illustrations-b64/<slug>.b64` として記事と同じコミット（またはその直後）でpush。
詳細・プロンプトテンプレートは `STYLE-GUIDE.md`（ボックスの character フォルダ）を参照。
