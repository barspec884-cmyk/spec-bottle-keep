# ボトルキープ台帳（Bar SPEC）— Vercel 版

## 入っているファイル
- `index.html` … 台帳の画面
- `api/` … データの保存・ログインをする部分（Vercel が自動で動かします）
- `package.json` … 設定ファイル（触らなくてOK）

## 公開の手順
1. GitHub に新しいリポジトリを作り、このフォルダの中身をすべてアップロードする
   （「Add file」→「Upload files」に、フォルダごとドラッグでOK。`api` フォルダも忘れずに）
2. Vercel で「Add New…」→「Project」→ 1 のリポジトリを選んで「Deploy」
3. できたプロジェクトの「Storage」タブ →「Upstash」（Redis）を選んで無料プランで作成し、このプロジェクトに「Connect」
4. 「Settings」→「Environment Variables」に次の2つを追加
   - `STAFF_PASSWORD` … スタッフが入力するパスワード
   - `SESSION_SECRET` … 長くてでたらめな英数字（30文字以上。人に教えない）
5. 「Deployments」タブ → いちばん上の「…」→「Redeploy」で再デプロイ

## メモ
- パスワードを変えると、全員がログインし直しになります（`SESSION_SECRET` を変えた場合も同じ）
- 写真は小さく縮めてから保存しています
- データのバックアップは、台帳タブの「CSVで保存」から
