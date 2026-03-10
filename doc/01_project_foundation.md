# 01. プロジェクト基盤と責務分離

完了した項目は `【】` を `【×】` に変更する。

## 背景

AGENTS.md の「data layer / diagnosis logic / UI layer を分離」「manual execution first」「future scheduled jobs ready」に対応する。

## TODO

- 【×】`src/` 配下の責務を `data` `diagnosis` `ui` などに分ける
- 【×】手動実行の入口を `scripts/` に揃え、引数の契約を決める
- 【×】将来の定期実行でも再利用できる共通インターフェースを定義する
- 【×】モックデータでも同じ実行フローを通せる構成にする

## 完了条件

- 【×】新しい処理をどこに置くべきか迷わない
- 【×】手動実行から定期実行へ移行しても大きな作り直しが不要
