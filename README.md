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

## 3Dモデル

`hyohon.html` で観察できます(three.js をCDNから読むため、通信が必要)。`#noko-ps1` のように、虫とモデルを指定して開けます。

| 虫 | 精細版 | 軽量版 | PS1風ローポリ版 |
|---|---|---|---|
| コーカサスオオカブト | `caucasus.glb` 約27万三角形 | `caucasus-low.glb` 約11万 | `caucasus-ps1.glb` 687 |
| ヘラクレスオオカブト | `hercules.glb` 約25万三角形 | `hercules-low.glb` 約10万 | `hercules-ps1.glb` 643 |
| ニジイロクワガタ | `nijiiro.glb` 約23万三角形 | `nijiiro-low.glb` 約8万 | `nijiiro-ps1.glb` 613 |
| ゴロファ・ポルテリ | `golofa.glb` 約20万三角形 | `golofa-low.glb` 約10万 | `golofa-ps1.glb` 647 |
| カブトムシ | `kabuto.glb` 約18万三角形 | `kabuto-low.glb` 約6万 | `kabuto-ps1.glb` 605 |
| オウゴンオニクワガタ | `ougon.glb` 約18万三角形 | `ougon-low.glb` 約7万 | `ougon-ps1.glb` 618 |
| ノコギリクワガタ | `nokogiri.glb` 約16万三角形 | `nokogiri-low.glb` 約6万 | `nokogiri-ps1.glb` 631 |

- 形はすべてコードで生成します。`npm run export` でGLBを作り直せます(`npm run export nokogiri` で1匹だけ)。
- ヘラクレスとコーカサスは標準の大きさで作り、根元のノードの倍率(1.7と1.56)で実寸にしています。観察ページでは、どの虫も同じくらいの大きさで見せます。
- 単位は 1 = 1cm、+Y が上、+Z が前。精細版の色は頂点カラー、ローポリ版は128×128・16色のテクスチャ1枚です。
- ニジイロクワガタとコーカサスの上翅は、頂点カラーに薄膜干渉(`KHR_materials_iridescence`)を重ねています。この拡張に対応しないソフトでは、見る角度による色の変化が出ません。
- 頭、触角、6本の脚(腿節・脛節・符節)、左右の上翅、クワガタの大アゴが別ノードで、関節として動きます。
- アニメーション: `idle`、`walk`、`lift`(カブトムシは角のはね上げ、クワガタははさんで持ち上げる、ゴロファは前脚で払ってから角をはね上げる、ヘラクレスは角ではさんで体を起こす、コーカサスは3本の角ではさんで投げる)
- PS1風の描画のくせ(頂点の丸め、テクスチャの歪み、ディザ)は観察ページ側で付けるため、GLBを他のソフトで開くと普通のローポリに見えます。

虫を増やすときは、`models/kit.js`(精細版の道具)と `models/kit-ps1.js`(ローポリ版の道具)を使い、寸法と色を `spec` に、虫ごとの形を `build()` に書きます。

## 3Dの対戦

`taisen.html` をブラウザで開くと、7匹から1匹を選んで、コンピューターの虫と3Dで対戦できます(three.js をCDNから読むため、通信が必要)。格が上がっていく「勝ち抜き6番」と、相手と強さを選ぶ「1番勝負」があります。相手の体力をなくすか、切り株から押し出せば勝ちです。

| 操作 | キー | 効果 |
|---|---|---|
| 押す(長押し) | → / D | 前進。粘りを消費する |
| ふんばる(長押し) | ↓ / S | 押し込みを抑えて粘りを回復。相手に押されている間は、超必殺技のゲージもよくたまる |
| かち上げ | スペース | 相手の粘りが赤い時に決まり、投げ技になる。早すぎると隙ができる |
| 超必殺技 | Enter / E | ゲージが満ちると出せる |
| 輪に合わせる | どの操作でも | 立ち合いは有利な位置から始まる。技の最中は、攻め手なら傷が増え(追い打ち)、受け手なら減る(受け身) |
| 一時停止 | P / Esc | |

- `taisen.js`: ルール、能力値、AI。画面に依存しない。能力値は合計が同じになるように決めたゲーム用の設定で、実際の虫の強さではない
- `taisen-view.js`: 試合の状態から、2匹の姿勢・位置・カメラを決める
- `taisen.html`: 画面、入力、進行

`test/taisen.test.js` で、模擬試合を繰り返してどの虫の勝率も38〜62%に収まること、格が上がるほど手ごわくなること、放置や連打では上位に勝てないことを確かめています。

## 必殺技

`waza.html` をブラウザで開くと、7匹の必殺技(1匹につき投げ技と超必殺技が1つずつ、計14技)を3Dで見られます。相手の虫の変更、スロー、コマ送り、効果音つき。`waza.html#hoshikudaki` のように技の id で直接開けます。

| 虫 | 投げ技(もとの動き) | 超必殺技 |
|---|---|---|
| カブトムシ | 月輪返し(バックドロップ) | 天雷落とし |
| ノコギリクワガタ | 渦潮まわし(ジャイアントスイング) | 丸鋸嵐 |
| オウゴンオニクワガタ | 金杭打ち(パイルドライバー) | 黄金流星 |
| ゴロファ・ポルテリ | 草薙ぎ払い(足払いと、たたきつけ) | 千手角 |
| ヘラクレスオオカブト | 大断崖(ブレーンバスター) | 星砕き |
| ニジイロクワガタ | 虹橋(ジャーマンスープレックス) | 七色分身 |
| コーカサスオオカブト | 三つ又落とし(パワーボム3連発) | 三連火山 |

技名、動き、演出、効果音はこのゲームのためのオリジナルです。実際の虫の行動ではありません。

- `waza.js`: 技の一覧と振り付け(2匹の動き、カメラ、演出の時刻)、時刻から姿勢を求める計算。画面に依存せず、対戦でも同じものを使う
- `waza-stage.js`: 舞台(夜の森の切り株)と演出。どの時刻でも単独で描ける
- `oto.js`: 効果音。その場で合成する。対戦と共用
- `lettering.js`: 立体文字。対戦、カードと共用

## カード

`cards.html` をブラウザで開くと、7匹の「樹液番付カード」(63×88mm)を見られます。押すと裏返り、裏は真上から見た実物大です。絵、枠、文字、遊び方はすべてこのリポジトリで作ったオリジナルです。

- `cards/data.js`: 札の名前、色、構図、産地、説明。`cards/sizes.js`: モデルから測った寸法(書き出したもの)
- `cards/print/sheet-a4.pdf`: 印刷用(A4、1ページ目が表、2ページ目が裏。倍率100%、両面印刷は長辺とじ)
- 作り直す: `node tools/render-cards.cjs`(Playwright が必要。`art` で絵と寸法だけ、`print` でPDFと1枚ずつのPNGだけ)。モデルの形を変えたら実行する

寸法は強さの設定値ではなく、静止した姿勢のモデルを `tools/measure.cjs` で測った値です。全長は角か大アゴの先から腹端までの前後の長さ、角・アゴは複眼の間から先端までの直線、前脚は節の長さの合計(付け根から爪)、高さは床から一番高い所まで。モデルの厚みや脚の長さには推定が含まれるため、標本の実測値ではありません。

産地は [GBIF](https://www.gbif.org/) の国別の観察記録(2026年12月30日)で確かめました。「オーストラリア最大」は [Wikipedia](https://en.wikipedia.org/wiki/Phalacrognathus_muelleri) によります。ほかの説明の出典は次の節にあります。

### 形の根拠

文献の検索結果で確認した点:

- カブトムシ: 頭角は先が二度、胸角は一度分かれ([Scientific Reports](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229555))、頭角の断面は三角形に近い([Science News](https://www.sciencenews.org/blog/wild-things/rhinoceros-beetles-horn-shape-reflects-fighting-style))。体長は角を除き30〜54mm([Honda 生きもの図鑑](https://www.honda.co.jp/outdoor/knowledge/adventure/picture-book/kabutomushi/))、頭角は体長の1/3〜2/3。触角は先端3節が片状([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Key/Dynastinae-key.pdf))
- ノコギリクワガタ: 大型オスは長く大きく湾曲した大アゴを持ち、体は赤褐色から黒褐色([Honda 生きもの図鑑](https://www.honda.co.jp/outdoor/knowledge/adventure/picture-book/nokogirikuwagata/))。オスの体長は約25.8〜74.7mm。鞘翅長19.7mmより大きい個体が大型([北海道大学](https://www.agr.hokudai.ac.jp/gs/master/2019/19033203.pdf))
- オウゴンオニクワガタ: 金色の光沢を持ち、体長は約4〜8cm([Insect Wiki](https://insects.fandom.com/wiki/Allotopus)、愛好家が編集)。オスの後脚の脛節には、主な棘の上に小さな棘が2本ある([1894年の記載論文](https://www.zobodat.at/pdf/Deutsche-Ent-Zeitschrift_1894_0161-0167.pdf)、文字認識の乱れあり)。真上から見た体の比率、翅の輪郭、大アゴの線と先の形、小楯板、脛節と符節の長さと色、頭と前胸のくぼみ、触角、地金の色は、オスの標本写真1枚を測って合わせた(写真はリポジトリに含めない)。全長を約7cmと仮定した比率で、実測値ではない
- ゴロファ・ポルテリ(ノコギリタテヅノカブト): 頭角は長く反り返って縁に歯が並び、胸角はさらに細長くほぼ垂直で、滑らかで前面に金色の毛が密生する。前脚の脛節と符節が極端に長い。戦うときは頭角を下げて相手の下に差し込み、前脚で相手の脚をかき外した直後に頭をはね上げる([Eberhard 1977](https://groups.csail.mit.edu/mac/projects/psyche/84/84-292.html)、文字認識の乱れあり)。頭角の断面は円形([PNAS 2014](https://www.pnas.org/doi/10.1073/pnas.1409585111)、検索結果の要約で確認)。体の比率、角の曲線、前脚の長さ、小楯板、地金の色は、[ネブラスカ大学の標本画像](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Golofa/G-porteri/G-porteri.html)のオス(真上・斜め・真横)を測って合わせた(画像はリポジトリに含めない)。角の先から腹端までの約6.5cmは[販売店の表記](https://insectdesigns.com/products/golofa-porteri-peru)による
- ヘラクレスオオカブト: 前胸がすぼまって長い胸角になり、下側に黄褐色の毛と、付け根から離れた1対の歯がある。頭角の上側の歯の数は個体で変わる。オスの上翅はオリーブ色で、湿ると黒くなる([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Dynastes/D-hercules/Dhercules.html))。大型オスは体(上翅)平均48mmに対して前胸と胸角が78mm、最大の個体は142mm。複眼の途中まで棒が横切る。戦うときは角で相手をはさみ、腹端と後脚だけで立つほど体を起こし、残る4本の脚を宙に伸ばして2〜8秒支えてから、たたきつけるか運び去る([Beebe 1947](https://archive.org/details/biostor-194274))。体の比率、2本の角の曲線と歯、上翅の輪郭と色は、同大学のオスの標本画像(真上・真横)を測って合わせた(画像はリポジトリに含めない)。全長13.5cmは大型の個体を想定した値で、この標本の実測ではない
- コーカサスオオカブト: 大型オスの平均は体長(角を除く)74.8mm、頭角44.6mm。頭角は棒状で、アトラスのスプーン状の頭角と区別でき、胸の両脇の点刻が粗く目立つ([Kawano 2002](https://typeset.io/pdf/character-displacement-in-giant-rhinoceros-beetles-2ln9xd4fcc.pdf)、アトラスと同じ場所にすむ集団の値)。頭角の小さな歯もアトラスとの違い、オスの全長は90〜130mm([Wikipedia](https://en.wikipedia.org/wiki/Chalcosoma_chiron))。頭角と2本の胸角で相手をはさみ、枝から投げ落とす([同属のモーレンカンプの記事](https://en.wikipedia.org/wiki/Moellenkampi_beetle)、コーカサスでの観察記録は見つかっていない)。体の比率、角の曲線、脚の長さ、色は、iNaturalistのオスの写真を測って合わせた(真上 [373924997](https://www.inaturalist.org/observations/373924997)、[287893653](https://www.inaturalist.org/observations/287893653)、[287928875](https://www.inaturalist.org/observations/287928875)、真横 [344092957](https://www.inaturalist.org/observations/344092957)、角の歯 [413804718](https://www.inaturalist.org/observations/413804718)、いずれもCC BY-NC 4.0)。別々の個体を組み合わせた比率で、写真はリポジトリに含めない。全長約10.8cmは、体長を7.5cmとして比率から求めた値
- ニジイロクワガタ: オスの体長は24〜70mm([Wikipedia](https://en.wikipedia.org/wiki/Phalacrognathus_muelleri)、検索結果の要約で確認)。真上から見た体の比率、大アゴの長さと二又の先、前胸と上翅の輪郭、脚の長さは、iNaturalistの大型オスの写真1枚を測って合わせた([観察208252197](https://www.inaturalist.org/observations/208252197)、CC BY 4.0)。大アゴの反り、付け根の歯、前胸の高さ、色の並びは、斜めと横の写真から見積もった(同観察と[255978406](https://www.inaturalist.org/observations/255978406)、[342155849](https://www.inaturalist.org/observations/342155849))。写真はリポジトリに含めない。全長7.0cmは記録の上限に合わせた値で、この個体の実測ではない
- クワガタムシ科: 触角は10節で「く」の字に折れ、符節は5節、前脚の脛節は外側に歯を持つ([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Lucanidae/Lucanidae-Overview/Lucanidaeinfo.html))

一般的な知識と見た目で決めた点(実測値ではない): コーカサスの投げる動きの速さと角度、上翅の光沢の材質、腹側の形、頭と触角と口の形(ヘラクレスと共通の部品)、ニジイロクワガタの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、上翅の膜の厚さと屈折率、体の厚み、腹側の形、ヘラクレスの脚の長さと角度、頭と触角と口の形、黒斑の位置、動きの速さ、ゴロファの立ち姿と脚の角度、頭角の歯の数、動きの速さ、口まわりと腹側の形、オウゴンオニクワガタの大アゴの反り上がり、体の厚み、くぼみの深さ、腿節の長さ(真上の写真では分からない)、各部の幅と厚み、脚の長さと角度、歯や棘の数と位置、上翅の条溝、毛、色の細部。
