# 敵スポーン管理（Tile Spawner）

MakeCode Arcade 向けの敵スポーン・デスポーン管理拡張機能です。

## 使い方の例

プレイヤーが別のタイルに移動したときに、左右5列の範囲から出現タイルを探して敵をスポーンし、離れた敵を元のタイルへ戻す基本例です。

![使い方の例](assets/images/code-example.jpg)

### 処理の流れ
1. **移動判定:** 「ゲームが更新された時」の中で、プレイヤーが前回のチェック位置から別のタイルに移動したかを判定します。
2. **出現タイルの検出:** 左右5列・上から指定行数の中から出現タイルを探し、見つかった座標（行が `0` 以上）を変数に保存します。
3. **敵のスポーン:** 出現タイルを透明にして敵スプライトを生成・配置します。
4. **離れた敵の復元:** プレイヤーから左右5列より離れた敵スプライトを削除し、元の出現タイルに戻します。

## 拡張機能として使用

このリポジトリは、MakeCode で **拡張機能** として追加できます。

- [https://arcade.makecode.com/](https://arcade.makecode.com/) を開く
- **新しいプロジェクト** をクリックしてください
- ギアボタンメニューの中にある **拡張機能** をクリックしてください
- **https://github.com/saito-programming/pxt-tile-spawner** を検索してインポートします。

## このプロジェクトを編集します

MakeCode でこのリポジトリを編集します。

- [https://arcade.makecode.com/](https://arcade.makecode.com/) を開く
- **読み込む** をクリックし、 **URLから読み込む...** をクリックしてください
- **https://github.com/saito-programming/pxt-tile-spawner** を貼り付けてインポートをクリックしてください

#### メタデータ (検索、レンダリングに使用)

- for PXT/arcade
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
