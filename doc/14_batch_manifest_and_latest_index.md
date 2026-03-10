# 14. Batch Manifest と Latest Index

完了した項目は `【】` を `【×】` に変更する。

## 背景

scheduled 実行では複数 job が 1 回の run にまとまるため、job 単体 manifest だけでなく run 全体の manifest と latest index が必要になる。

## TODO

- 【×】複数 profile をまとめて実行する batch runner を追加する
- 【×】run 全体の `batch-manifest.json` を出力する
- 【×】`output/runs/latest.json` に最新 batch 情報を残す
- 【×】scheduled wrapper を batch runner ベースへ切り替える
- 【×】README に batch / latest の説明を追記する

## 完了条件

- 【×】定期実行 1 回分の結果を 1 つの manifest で追える
- 【×】最新の run を固定パスから参照できる
