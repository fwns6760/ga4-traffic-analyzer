# 17. Live GA4 実データ分析

完了した項目は `【】` を `【×】` に変更する。

## 背景

`doc/16` で live GA4 接続は通ったため、次は実データに対して traffic drop ルールに沿った分析を行う。`ga4-traffic-drop-diagnosis` と `ga4-weekly-summary` の出力をもとに、DoD / WoW / YoY の比較、落ち込み URL、主因候補、優先度、次チェックを整理する。

## 全量タスク

### 1. ベースデータ取得

- 【×】DoD で live GA4 diagnosis を実行する
- 【×】WoW で live GA4 diagnosis を実行する
- 【×】YoY で live GA4 diagnosis を実行する
- 【×】weekly summary を live GA4 で実行する

### 2. 全体下落の判定

- 【×】sessions / users / conversions / CVR の4指標を DoD / WoW / YoY で比較する
- 【×】50 パーセント以上の下落があるかを metric 単位で判定する
- 【×】全体トラフィックの incident か、局所的な下落かを結論づける

### 3. 落ち込み箇所の特定

- 【×】top dropped URLs を抽出する
- 【×】page path 単位の落ち込みを並べる
- 【×】article group 単位の落ち込みを並べる
- 【×】directory 単位の落ち込みを並べる
- 【×】50 パーセント以上の下落 URL を抽出する

### 4. ディメンション別の主因整理

- 【×】landing page の落ち込みを確認する
- 【×】source / medium の落ち込みを確認する
- 【×】device の落ち込みを確認する
- 【×】country の落ち込みを確認する
- 【×】new / returning の落ち込みを確認する
- 【×】campaign の落ち込みを確認する
- 【×】default channel group の落ち込みを確認する
- 【×】content group の落ち込みを確認する
- 【×】主因候補ディメンションを上位 3 件まで絞る

### 5. 仮説と優先度の整理

- 【×】cause hypotheses を最大 3 件に絞る
- 【×】各仮説に evidence を付ける
- 【×】priority を High / Medium / Low で判定する
- 【×】human operator 向け next checks を具体化する

### 6. 成果物更新

- 【×】markdown の最終版を更新する
- 【×】slack-ready text の最終版を更新する
- 【×】必要なら scheduled batch の最新 run を見て差分を確認する

## TODO

- 【×】live GA4 の diagnosis を DoD / WoW / YoY で出し直し、全体下落の有無を比較する
- 【×】50 パーセント以上の下落が出ている metric / dimension / URL を抽出する
- 【×】landing page / source medium / device / country / new returning / campaign / channel group / content group の主因候補を整理する
- 【×】page path / article group / directory の粒度で優先調査対象を並べる
- 【×】cause hypotheses を最大 3 件に絞って evidence と一緒にまとめる
- 【×】priority を High / Medium / Low で再判定する
- 【×】human operator 向け next checks を具体化する
- 【×】markdown と slack-ready の最終サマリーを更新する

## 完了条件

- 【×】全体トラフィックとして incident 判定か、局所的な落ち込みかを説明できる
- 【×】優先して確認すべき URL とセグメントが明確になっている
- 【×】仮説、優先度、次チェックが人間の運用判断に使える形で揃っている

## 確認方法

### 回帰確認

- `npm test`
- `npm run smoke`

### 実データ確認

- `npm run diagnose -- --source ga4 --comparison day_over_day --format markdown`
- `npm run diagnose -- --source ga4 --comparison week_over_week --format markdown`
- `npm run diagnose -- --source ga4 --comparison year_over_year --format markdown`
- `npm run weekly-summary -- --source ga4 --format markdown`
- `./scripts/run_scheduled_jobs.sh --source ga4`

### 確認する成果物

- `output/traffic-drop-diagnosis.md`
- `output/traffic-drop-diagnosis.txt`
- `output/traffic-drop-diagnosis.csv`
- `output/traffic-drop-diagnosis.json`
- `output/weekly-summary.md`
- `output/weekly-summary.txt`
- `output/weekly-summary.json`
- `output/runs/latest.json`
- `output/runs/<timestamp>/batch-manifest.json`
