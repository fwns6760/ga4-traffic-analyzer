# 10. テストと CI 整備

完了した項目は `【】` を `【×】` に変更する。

## 背景

manual execution first の次段として、回帰を壊さずに機能追加できる最低限の自動確認を整える。

## TODO

- 【×】Node 標準の test runner で request / report / data source のテストを追加する
- 【×】mock source の回帰と ga4 source の smoke test を自動化する
- 【×】`npm test` でローカル実行できるようにする
- 【×】GitHub Actions で push / pull request 時にテストを回す
- 【×】README にテスト実行方法を追記する

## 完了条件

- 【×】主要なデータ変換とレポート生成が自動テストで守られている
- 【×】ローカルでも CI でも同じコマンドで確認できる
