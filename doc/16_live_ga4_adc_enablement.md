# 16. Live GA4 接続と ADC 運用

完了した項目は `【】` を `【×】` に変更する。

## 背景

mock 実行だけでなく、既存の Google Cloud / GA4 環境を使って live GA4 をこのリポジトリから直接実行できるようにする。`seo-analyzer` 側で使っている ADC 運用と整合させつつ、既存の service account 環境変数方式も壊さない。

## TODO

- 【×】CLI から `.env` を自動読込できるようにする
- 【×】service account 環境変数に加えて ADC / `gcloud` フォールバックを追加する
- 【×】ADC 利用時の quota project を設定・送信できるようにする
- 【×】GA4 Data API の `dateRanges` 契約を実 API に合わせる
- 【×】live GA4 で diagnosis を実行し、`output/traffic-drop-diagnosis.*` を出力する
- 【×】live GA4 で weekly summary を実行し、`output/weekly-summary.*` を出力する
- 【×】live GA4 で scheduled batch を実行し、`output/runs/latest.json` を更新する
- 【×】README と test を更新する

## 完了条件

- 【×】`--source ga4` が既存の Google アカウント接続または service account で動く
- 【×】diagnosis / weekly summary / scheduled batch を live GA4 で end-to-end 実行できる
- 【×】回帰は `npm test` と `npm run smoke` で担保される
