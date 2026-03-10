# 18. Live Analysis UI 整備

完了した項目は `【】` を `【×】` に変更する。

## 背景

`doc/17` で live GA4 の分析を進める一方、UI 側ではその結果を人が判断しやすく見るための整理が必要になる。分析ロジックと UI 変更は別で追跡し、どちらが終わってどこが残っているかを明確にする。

## TODO

- 【×】latest run の side rail から live GA4 run を見分けやすくする
- 【×】DoD / WoW / YoY の比較結果を UI で切り替えて確認しやすくする
- 【×】dropped URL の優先度と driver 情報を視認しやすくする
- 【×】cause hypotheses / priority / next checks の読みやすさを上げる
- 【×】必要なら live run の再実行導線を UI 要件として切り出す
- 【×】README と UI 確認手順を更新する

## 完了条件

- 【×】運用担当が UI 上で最新 live 分析結果を迷わず読める
- 【×】比較軸、落ち込み URL、仮説、次チェックが画面上で追いやすい
- 【×】UI 変更の確認手順が README か task に明記されている
