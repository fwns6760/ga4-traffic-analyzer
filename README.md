# GA4 Traffic Analyzer

GA4 のトラフィック低下を、再現可能な CLI と静的 UI で確認するための分析ツールです。  
mock データでも動き、実際の GA4 プロパティにも接続できます。

## できること

- 全体トラフィックの低下を検知
- `前日比`、`前週比`、`前年比` の 3 軸で比較
- 次の指標を横断して確認
  - セッション
  - ユーザー
  - コンバージョン
  - CVR
- 次のディメンション別に落ち込みを確認
  - ランディングページ
  - 参照元 / メディア
  - デバイス
  - 国
  - 新規 / リピーター
  - キャンペーン
  - デフォルトチャネルグループ
  - コンテンツグループ
- 次の成果物を出力
  - Markdown
  - Slack 文面
  - CSV
  - JSON
- static UI で live GA4 / mock を切り替えて確認
- scheduled batch 実行と latest run 確認

## このリポジトリの状態

実装済み:

- GA4 低下診断 CLI
- weekly summary CLI
- job / batch runner
- scheduled workflow
- GA4 風の static UI
- latest run side rail
- live GA4 接続
  - service account
  - `gcloud` ADC
  - quota project 対応

現在の live GA4 成果物は `output/` 配下に生成されます。  
ただし `output/` は `.gitignore` 対象なので、GitHub には通常含めません。

## ディレクトリ構成

- `AGENTS.md`
  - この repo の運用ルール
- `.codex/skills/`
  - GA4 分析用の repo-local skills
- `doc/`
  - 実装タスクと進捗管理
- `src/data/`
  - mock / GA4 データ取得、認証、期間計算
- `src/diagnosis/`
  - 低下判定、優先度、仮説生成
- `src/reporting/`
  - Markdown / Slack / CSV / JSON 出力
- `src/cli/`
  - CLI エントリポイント
- `src/app/`
  - static UI
- `scripts/`
  - 手動実行用シェルスクリプト
- `config/jobs/`
  - job 定義
- `config/batches/`
  - batch 定義

## 動作環境

- Node.js 22 以上
- 外部 npm パッケージへの依存はありません

## セットアップ

`.env` は任意ですが、live GA4 を使う場合は必要です。

```bash
cp .env.example .env
```

CLI は repo 直下の `.env` を自動読込します。  
シェルで export した環境変数がある場合は、そちらが優先されます。

## mock で実行する

低下診断:

```bash
npm run diagnose -- --source mock --comparison day_over_day --format markdown
```

期間と指標を指定する例:

```bash
npm run diagnose -- --source mock --comparison week_over_week --start 2026-03-03 --end 2026-03-09 --metrics sessions,conversions --format markdown
```

診断 bundle 一式を出す:

```bash
./scripts/diagnose_traffic_drop.sh --source mock --comparison day_over_day
```

週次 summary:

```bash
npm run weekly-summary -- --source mock --format slack
```

週次 bundle 一式を出す:

```bash
./scripts/weekly_summary.sh --source mock
```

job / batch 実行:

```bash
npm run run-job -- --job config/jobs/daily-traffic-drop.json
npm run run-batch -- --batch config/batches/scheduled-default.json
```

## live GA4 で実行する

`--source ga4` を付けると live GA4 を使います。

例:

```bash
npm run diagnose -- --source ga4 --comparison day_over_day --start 2026-03-03 --end 2026-03-09 --metrics sessions,users,conversions,cvr --format markdown
```

必要な設定:

- `GA4_PROPERTY_ID`
- 次のどちらか
  - `GA4_CREDENTIALS_JSON`
  - `GA4_CLIENT_EMAIL` と `GA4_PRIVATE_KEY`
- または `gcloud` ADC

ADC を使う場合:

```bash
gcloud auth application-default login --scopes=https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/analytics.readonly
```

quota project が必要な場合:

```bash
gcloud auth application-default set-quota-project <project-id>
```

または `.env` に設定します。

```dotenv
GA4_QUOTA_PROJECT=your-project-id
```

注意:

- 対象の Google アカウントまたは service account に GA4 プロパティ権限が必要です
- 秘密情報は環境変数だけで管理してください

## UI

起動:

```bash
npm run serve
```

表示先:

```text
http://127.0.0.1:4173
```

UI で確認できるもの:

- 比較軸の切り替え
- summary cards
- 異常カード
- セグメント別の主要変化
- 下落 URL
- 原因仮説
- 次の確認事項
- 最新 scheduled run
- live GA4 / mock の切り替え

live GA4 分析成果物が `output/live-ga4-analysis/*.json` にある場合、UI から `live GA4` を選べます。

## 出力ファイル

主な生成先:

- `output/traffic-drop-diagnosis.*`
- `output/weekly-summary.*`
- `output/live-ga4-analysis/`
- `output/runs/latest.json`
- `output/runs/<timestamp>/`

`output/` は生成物置き場であり、通常は GitHub に push しません。

## テスト

```bash
npm test
```

smoke:

```bash
npm run smoke
npm run smoke-job
npm run scheduled-smoke
```

## GitHub Actions

scheduled workflow:

- `.github/workflows/scheduled-reports.yml`
- 毎日 `02:10 UTC` に実行
- `workflow_dispatch` でも起動可能
- 出力は `scheduled-reports-output` artifact として保存

ローカル equivalent:

```bash
./scripts/run_scheduled_jobs.sh --source mock
```

## GitHub へ SSH で上げる

この作業コピーには最初 `.git` がないため、まず git 初期化が必要です。

```bash
git init -b main
git add .
git commit -m "Initial commit"
```

GitHub 側で空 repo を作成したあと、SSH remote を設定します。

```bash
git remote add origin git@github.com:<your-account>/<your-repo>.git
git push -u origin main
```

接続確認:

```bash
ssh -T git@github.com
```

## 公開時の注意

- `.env` は commit しない
- `output/` は commit しない
- GA4 の秘密情報は README に書かない
- 個人情報や検索クエリは出力しない

## repo-local skills

Codex で使う前提の skill:

- `ga4-traffic-drop-diagnosis`
- `ga4-weekly-summary`
