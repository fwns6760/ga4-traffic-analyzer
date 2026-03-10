# 02. データ取得と安全な設定管理

完了した項目は `【】` を `【×】` に変更する。

## 背景

AGENTS.md の「Keep secrets in environment variables only」「Do not output personal data or search queries」「Prefer reproducible logic in scripts」に対応する。

## TODO

- 【×】GA4 接続情報を環境変数のみで受ける
- 【×】個人データや検索クエリを取得・出力しないフィルタを定義する
- 【×】日付範囲・比較軸・対象指標を引数で固定化し、再実行可能にする
- 【×】実データとモックデータで同じ入力モデルを使う

## 完了条件

- 【×】秘密情報のハードコードがない
- 【×】同じ入力条件で同じ分析を再現できる
