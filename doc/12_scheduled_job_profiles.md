# 12. 定期実行向けジョブプロファイル

完了した項目は `【】` を `【×】` に変更する。

## 背景

manual execution first を維持しつつ、後から cron や GitHub Actions scheduled workflow に載せやすい共通入口を作る。

## TODO

- 【×】ジョブ設定ファイルから実行条件を読む runner を追加する
- 【×】相対期間から `start` / `end` を解決できるようにする
- 【×】ジョブごとに timestamped output と manifest を残す
- 【×】daily diagnosis と weekly summary の標準プロファイルを追加する
- 【×】README に profile 実行方法を追記する

## 完了条件

- 【×】手動実行と将来の定期実行が同じ job profile を使える
- 【×】いつ、どの条件で、どの成果物を出したか manifest で追える
