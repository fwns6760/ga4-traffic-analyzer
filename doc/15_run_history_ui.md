# 15. Run History UI

完了した項目は `【】` を `【×】` に変更する。

## 背景

scheduled 実行の成果物は `output/runs/latest.json` と `batch-manifest.json` に集約されているが、既存 UI からはその状態を確認できない。運用画面として最新 run の結果を直接見えるようにする。

## TODO

- 【×】`output/runs/latest.json` を UI から読み込む
- 【×】`batch-manifest.json` の job 一覧を side rail に表示する
- 【×】priority、期間、比較軸、metrics、artifact link を表示する
- 【×】run index 不在時の empty state を用意する
- 【×】README と test を更新する

## 完了条件

- 【×】UI で最新 scheduled run の状態を確認できる
- 【×】manifest / markdown / slack / csv / json へ直接遷移できる
- 【×】run history helper のパス変換ロジックが test で担保される
