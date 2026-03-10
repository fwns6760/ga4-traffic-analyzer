# 13. Scheduled Workflow 整備

完了した項目は `【】` を `【×】` に変更する。

## 背景

job profile runner を GitHub Actions の schedule と workflow_dispatch から使えるようにし、将来の定期運用へ直結させる。

## TODO

- 【×】daily と weekly をまとめて回す一括実行スクリプトを追加する
- 【×】GitHub Actions の scheduled workflow を追加する
- 【×】workflow_dispatch で source や now を上書きできるようにする
- 【×】artifact に scheduled 実行結果を保存する
- 【×】README に scheduled workflow の使い方を追記する

## 完了条件

- 【×】手動でも GitHub Actions でも同じ profile 群を実行できる
- 【×】定期実行結果を artifact で回収できる
