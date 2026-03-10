# 09. スクリプト運用・ローカルスキル・週次サマリー

完了した項目は `【】` を `【×】` に変更する。

## 背景

AGENTS.md の「Always use repo-local skills for GA-related analysis tasks」「Use ga4-traffic-drop-diagnosis for traffic drop analysis」「Use ga4-weekly-summary for weekly GA4 summaries」「Support manual execution first. Keep the structure ready for future scheduled jobs.」に対応する。

## TODO

- 【×】`scripts/diagnose_traffic_drop.sh` を手動実行できる形にする
- 【×】`scripts/weekly_summary.sh` を手動実行できる形にする
- 【×】traffic drop 分析と weekly summary で共通の出力契約を持たせる
- 【×】`ga4-traffic-drop-diagnosis` と `ga4-weekly-summary` を前提にした運用メモを整える
- 【×】将来の定期実行に向けて実行引数・出力先・失敗時の扱いを整理する

## 完了条件

- 【×】日次分析と週次サマリーをどちらも手動で回せる
- 【×】後からスケジューラに載せるときの追加作業が最小限で済む
