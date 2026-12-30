# 樹液番付

甲虫が丸太の上で押し合う、オリジナルの対戦アクションゲーム。`index.html` をブラウザで開くと遊べます(ビルド不要)。

| 操作 | キー | 効果 |
|---|---|---|
| 押す(長押し) | → / D | 前進。体力を消費。丸太が相手側へ下がると強い |
| ふんばる(長押し) | ↓ / S | 押し込みを抑えて体力を回復 |
| かち上げ | スペース | 相手の体力バーが赤い時に成功。早すぎると隙ができる |
| 一時停止 | P / Esc | |

- `logic.js`: 試合ルール、能力値、AI
- `beetles.js`: 虫の描画
- `main.js`: 画面、入力、進行

テスト: `npm install && npm test`

## 3Dモデル: カブトムシ

`kabuto.html` で観察できます(three.js をCDNから読むため、通信が必要)。形はすべて `models/kabuto3d.js` のコードで生成しています。

| ファイル | 内容 |
|---|---|
| `models/kabuto.glb` | 高精細版(約18万三角形) |
| `models/kabuto-low.glb` | ゲーム用(約6万三角形) |
| `models/kabuto-ps1.glb` | ローポリ版(605三角形、128×128・16色のテクスチャ1枚) |
| `models/kabuto-ps1.js` | ローポリ版の生成コードと、PS1風の描画(頂点の丸め、遠近補正なしのテクスチャ、15bit色+ディザ) |
| `models/kabuto3d.js` | 生成コード。`npm run export` でGLBを作り直す |

- 単位は 1 = 1cm、+Y が上、+Z が前。精細版の色は頂点カラーで、UVとテクスチャはありません。
- 頭、触角、6本の脚(腿節・脛節・符節)、左右の上翅が別ノードで、関節として動きます。
- PS1風の描画のくせは `kabuto.html#ps1` 側で付けているため、GLBを他のソフトで開くと普通のローポリに見えます。
- アニメーション(全モデル共通): `idle`、`walk`、`lift`(角のはね上げ)

### 形の根拠

文献の検索結果で確認した点:

- 頭角は先が二度、胸角は一度分かれる([Scientific Reports のゲノム論文](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229555)ほか)
- 頭角の断面は三角形に近い([Science News](https://www.sciencenews.org/blog/wild-things/rhinoceros-beetles-horn-shape-reflects-fighting-style))
- 体長は角を除き30〜54mm([Honda 生きもの図鑑](https://www.honda.co.jp/outdoor/knowledge/adventure/picture-book/kabutomushi/))。頭角は体長の1/3〜2/3
- カブトムシ亜科の触角は先端3節が片状([ネブラスカ大学 検索表](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Key/Dynastinae-key.pdf))

一般的な知識と見た目で決めた点(実測値ではない): 各部の幅と厚み、脚の長さと角度、前脚の歯3本、符節5節、上翅の条溝、毛、色。
