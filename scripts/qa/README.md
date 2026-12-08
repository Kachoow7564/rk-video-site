# 確認用のスクリプト

サイトの見た目と中身を機械的に確かめるための道具。公開されるサイトには含まれない。

先に `npm run build` と `npx astro preview --port 4321` を実行しておく（audit / header / heading-lines / screenshot は http://localhost:4321 を見に行く）。Playwright と Chromium が必要。

| ファイル | 確かめること | 使い方 |
|---|---|---|
| audit.cjs | 各ページの題名の位置、Contact帯とフッターの間隔、横スクロール、12列の枠から外れた要素、壊れた画像 | `node scripts/qa/audit.cjs 1440,390,320` |
| header.cjs | ヘッダーのロゴ・メニュー・アイコンの位置（6つの横幅） | `node scripts/qa/header.cjs` |
| heading-lines.cjs | 見出しがどこで折り返すか（5つの横幅） | `node scripts/qa/heading-lines.cjs` |
| screenshot.cjs | ページ全体の画像を保存 | `node scripts/qa/screenshot.cjs 出力先 1440,390 '[["home","/"]]'` |
| linkcheck.py | サイト内リンクと画像の行き先が存在するか | `python3 scripts/qa/linkcheck.py dist ""`（仮公開の形なら `dist /rk-video-site`） |
| export-work-images.cjs | 作例のサムネイル（2:1）と場面写真を、元画像から書き出す。上下の黒帯を切る | `node scripts/qa/export-work-images.cjs 元画像のフォルダ public/images/works` |
| export-self-assets.cjs | ロゴ、ファビコン、本人写真（Home・About）を元データから書き出す。色はサイトの色に置き換える | `node scripts/qa/export-self-assets.cjs 元データのフォルダ` |
