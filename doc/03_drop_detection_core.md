# 03. トラフィックドロップ判定コア

完了した項目は `【】` を `【×】` に変更する。

## 背景

AGENTS.md の「Scope: all traffic」「Metrics: sessions, users, conversions, CVR」「Comparisons: day over day, week over week, year over year」「Threshold: 50 percent or more decline」に対応する。

## TODO

- 【×】all traffic を対象にした集計を実装する
- 【×】sessions / users / conversions / CVR を同じ期間軸で計算する
- 【×】DoD / WoW / YoY を切り替えて比較できるようにする
- 【×】50 パーセント以上の下落を異常判定にする
- 【×】CVR 計算時のゼロ除算と欠損値の扱いを決める

## 完了条件

- 【×】指定期間に対して下落の有無を機械的に判定できる
- 【×】比較方法が変わっても判定結果の構造がぶれない
