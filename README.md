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
| ゴライアスオオツノハナムグリ | `goliath.glb` 約28万三角形 | `goliath-low.glb` 約11万 | `goliath-ps1.glb` 595 |
| パラワンオオヒラタクワガタ | `palawan.glb` 約24万三角形 | `palawan-low.glb` 約8万 | `palawan-ps1.glb` 683 |
| ゴホンヅノカブト | `gohon.glb` 約27万三角形 | `gohon-low.glb` 約10万 | `gohon-ps1.glb` 695 |
| タランドゥスツヤクワガタ | `tarandus.glb` 約26万三角形 | `tarandus-low.glb` 約9万 | `tarandus-ps1.glb` 699 |
| メタリフェルホソアカクワガタ | `metallifer.glb` 約27万三角形 | `metallifer-low.glb` 約9万 | `metallifer-ps1.glb` 695 |
| ヒジリタマオシコガネ | `sacer.glb` 約30万三角形 | `sacer-low.glb` 約11万 | `sacer-ps1.glb` 603 |
| ネプチューンオオカブト | `neptune.glb` 約28万三角形 | `neptune-low.glb` 約12万 | `neptune-ps1.glb` 699 |
| オオクワガタ | `okuwa.glb` 約24万三角形 | `okuwa-low.glb` 約8万 | `okuwa-ps1.glb` 695 |
| グラントシロカブト | `grant.glb` 約29万三角形 | `grant-low.glb` 約11万 | `grant-ps1.glb` 675 |
| ゲストロテナガコガネ | `tenaga.glb` 約29万三角形 | `tenaga-low.glb` 約12万 | `tenaga-ps1.glb` 643 |
| ミヤマクワガタ | `miyama.glb` 約23万三角形 | `miyama-low.glb` 約8万 | `miyama-ps1.glb` 685 |
| エレファスゾウカブト | `elephas.glb` 約28万三角形 | `elephas-low.glb` 約11万 | `elephas-ps1.glb` 672 |
| ギラファノコギリクワガタ | `giraffa.glb` 約17万三角形 | `giraffa-low.glb` 約6万 | `giraffa-ps1.glb` 687 |
| コーカサスオオカブト | `caucasus.glb` 約27万三角形 | `caucasus-low.glb` 約11万 | `caucasus-ps1.glb` 687 |
| ヘラクレスオオカブト | `hercules.glb` 約25万三角形 | `hercules-low.glb` 約10万 | `hercules-ps1.glb` 643 |
| ニジイロクワガタ | `nijiiro.glb` 約23万三角形 | `nijiiro-low.glb` 約8万 | `nijiiro-ps1.glb` 613 |
| ゴロファ・ポルテリ | `golofa.glb` 約20万三角形 | `golofa-low.glb` 約10万 | `golofa-ps1.glb` 647 |
| カブトムシ | `kabuto.glb` 約18万三角形 | `kabuto-low.glb` 約6万 | `kabuto-ps1.glb` 605 |
| オウゴンオニクワガタ | `ougon.glb` 約18万三角形 | `ougon-low.glb` 約7万 | `ougon-ps1.glb` 618 |
| ノコギリクワガタ | `nokogiri.glb` 約16万三角形 | `nokogiri-low.glb` 約6万 | `nokogiri-ps1.glb` 631 |

- 形はすべてコードで生成します。`npm run export` でGLBを作り直せます(`npm run export nokogiri` で1匹だけ)。
- ヘラクレス、コーカサス、ギラファ、エレファス、ゴライアス、パラワン、ゴホンヅノ、ゲストロテナガ、タランドゥス、メタリフェル、グラント、ヒジリタマオシコガネ、ネプチューン、オオクワガタは標準の大きさで作り、根元のノードの倍率(1.7、1.56、1.45、1.53、1.71、1.27、1.28、1.25、1.26、0.936、1.06、0.7、1.6、1.12)で実寸にしています。観察ページでは、どの虫も同じくらいの大きさで見せます。
- 単位は 1 = 1cm、+Y が上、+Z が前。精細版の色は頂点カラー、ローポリ版は128×128・16色のテクスチャ1枚です。
- ニジイロクワガタとコーカサスの上翅は、頂点カラーに薄膜干渉(`KHR_materials_iridescence`)を重ねています。この拡張に対応しないソフトでは、見る角度による色の変化が出ません。エレファスゾウカブトとミヤマクワガタの毛の質感と、ゴライアスのつやの弱い白黒の質感は `KHR_materials_sheen` を使い、対応しないソフトでは、毛のつやが出ません。
- 頭、触角、6本の脚(腿節・脛節・符節)、左右の上翅、クワガタの大アゴが別ノードで、関節として動きます。
- アニメーション: `idle`、`walk`、`lift`(カブトムシは角のはね上げ、クワガタははさんで持ち上げる、ゴロファは前脚で払ってから角をはね上げる、ヘラクレスは角ではさんで体を起こす、コーカサスは3本の角ではさんで投げる、ゴライアスは角を左右にこじってから持ち上げる、ヒジリタマオシコガネは頭と前脚ですくって放り投げる、ネプチューンは角ではさんで体を起こし、左右に振り回す)
- PS1風の描画のくせ(頂点の丸め、テクスチャの歪み、ディザ)は観察ページ側で付けるため、GLBを他のソフトで開くと普通のローポリに見えます。

虫を増やすときは、`models/kit.js`(精細版の道具)と `models/kit-ps1.js`(ローポリ版の道具)を使い、寸法と色を `spec` に、虫ごとの形を `build()` に書きます。

## 3Dの対戦

`taisen.html` をブラウザで開くと、虫カード(20枚)と技カード(40枚)から1枚ずつ選んで、コンピューターの虫と3Dで闘えます(three.js をCDNから読むため、通信が必要)。格が上がっていく「勝ち抜き6番」と、相手・技・強さを選ぶ「1番勝負」があります。

毎回、グー・チョキ・パーのどれかを出し合い、勝った方だけが攻撃します。

| 手 | 動き | 勝てる相手 | キー |
|---|---|---|---|
| グー | 押し | チョキ | 1 / ← |
| チョキ | かち上げ | パー | 2 / ↑ ↓ |
| パー | ふんばり | グー | 3 / → |

- **ダメージ**: 虫カードにある、勝った手の数だけ相手の体力が減る。0になれば決着
- **樹液**: 1滴持って始まり、負けると1滴、あいこなら両方に1滴たまる(5滴まで)。あいこのたびに、次の一撃が5ずつ重くなる
- **技**: 技カードと同じ手で勝ち、樹液が足りていれば必殺技が出てダメージが増える。技はどの虫でも使え、持ち主の虫が使うとさらに5増える
- **気配**: 相手の構えから次の手が少し読める。当たる割合は序ノ口で約76%、横綱で約38%
- 一時停止は P / Esc

コンピューターの手は、こちらが選ぶ前に決まっています。強い相手は、技の出る手と、こちらが最近よく出した手を見て選びます。

- `cards/data.js`: 虫カードと技カードの数、三すくみの関係。数はゲーム用の設定で、実際の虫の強さではない
- `taisen.js`: ルールとAI。画面に依存しない
- `taisen-view.js`: 試合の状態から、2匹の姿勢・位置・カメラを決める
- `taisen.html`: 画面、入力、進行

`test/taisen.test.js` で、模擬試合を繰り返してどの虫カードと技カードの勝率も42〜58%に収まること、格が上がるほど手ごわくなること、同じ手の連打は横綱に通じないこと、どの虫がどの技を使っても動きが破綻しないことを確かめています。

## 必殺技

`waza.html` をブラウザで開くと、20匹の必殺技(1匹につき投げ技と超必殺技が1つずつ、計40技)を3Dで見られます。相手の虫の変更、スロー、コマ送り、効果音つき。`waza.html#hoshikudaki` のように技の id で直接開けます。

| 虫 | 投げ技(もとの動き) | 超必殺技 |
|---|---|---|
| カブトムシ | 月輪返し(バックドロップ) | 天雷落とし |
| ノコギリクワガタ | 渦潮まわし(ジャイアントスイング) | 丸鋸嵐 |
| オウゴンオニクワガタ | 金杭打ち(パイルドライバー) | 黄金流星 |
| ゴロファ・ポルテリ | 草薙ぎ払い(足払いと、たたきつけ) | 千手角 |
| ヘラクレスオオカブト | 大断崖(ブレーンバスター) | 星砕き |
| ニジイロクワガタ | 虹橋(ジャーマンスープレックス) | 七色分身 |
| コーカサスオオカブト | 三つ又落とし(パワーボム3連発) | 三連火山 |
| ギラファノコギリクワガタ | 若竹しなり(ボディスラム) | 月断ち大鋏 |
| エレファスゾウカブト | 角お手玉(空中コンボ) | 泰山落とし |
| ミヤマクワガタ | 山彦返し(ロープ反動と、かち上げ) | 雪だるま割り |
| ゴライアスオオツノハナムグリ | けんか独楽(エアプレーンスピンと、体当たり) | 大輪花火 |
| パラワンオオヒラタクワガタ | 大畳返し(ショルダースルーと、はたき落とし) | 除夜の大鐘 |
| ゴホンヅノカブト | 流しそうめん(リフトアップと、すくい投げ) | 五重塔崩し |
| ゲストロテナガコガネ | 跳ね釣瓶(チョークスラムと、はね上げ) | 扇の的 |
| タランドゥスツヤクワガタ | くるみ割り(アイアンクロー) | 大餅つき(垂直落下の乱れ打ち) |
| メタリフェルホソアカクワガタ | 大車輪(ジャイアントスイングの縦回転) | 磁鉄大嵐(巨大な武器と、急降下のたたきつけ) |
| グラントシロカブト | 投げ縄落とし(投げ縄と、ハンマースロー) | 荒野超特急(雪崩式パワースラム) |
| ヒジリタマオシコガネ | 十柱倒し(ボウリングと、逆立ちの後ろ蹴り) | 日輪転がし(オーバーヘッドキックと、坂落とし) |
| ネプチューンオオカブト | 鯨返し(ボディスラムと、空中でのたたき落とし) | 大海割り(スピアーと、急降下の頭突き) |
| オオクワガタ | 樹洞落とし(引きこみと、飛び降りのフットスタンプ) | 黒金剛(ベアハッグと、頭上からの杭打ち) |

技名、動き、演出、効果音はこのゲームのためのオリジナルです。実際の虫の行動ではありません。

- `waza.js`: 技の一覧と、対戦の基本の動き(押し、かち上げなど)の振り付け(2匹の動き、カメラ、演出の時刻)、時刻から姿勢を求める計算。画面に依存せず、対戦でも同じものを使う
- `waza-stage.js`: 舞台(夜の森の切り株)と演出。どの時刻でも単独で描ける
- `oto.js`: 効果音。その場で合成する。対戦と共用
- `lettering.js`: 立体文字。対戦、カードと共用

## カード

`cards.html` をブラウザで開くと、「樹液番付カード」(63×88mm)の虫カード20枚と技カード40枚を見られます。押すと裏返り、虫カードの裏は真上から見た実物大です。印刷すれば、2人でじゃんけんをして遊べます(遊び方のカードつき。体力と樹液の記録には、メモやおはじきなどが要ります)。絵、枠、文字、遊び方はすべてこのリポジトリで作ったオリジナルです。

- `cards/data.js`: 札の名前、数、色、構図、産地、説明。`cards/faces.js` と `cards/faces.css`: 札の絵柄(対戦と共用)。`cards/sizes.js`: モデルから測った寸法(書き出したもの)
- レアリティ(N、R、SR): 強さは同じで、絵柄(虫の姿勢と構図)、枠、光り方が違う。いまはカブトムシだけで、N は今までの絵、R は月夜の飛翔、SR は暗い背景に稲妻と金の気をまとう姿。`cards/data.js` の `RARE` に姿勢、構図、色を書き、`tools/rare-studio.js` が奥の絵(jpg)と背景が透明な虫(webp)に分けて描く(SR は光だけの絵も)。画面では2枚の間に箔の光をはさみ、傾けると虫が枠から浮いて見える。SR の光はゆらめく。対戦と印刷用の札は N のまま
- `cards/print/sheet-a4.pdf`: 印刷用(A4、14ページ。奇数ページが表、次のページがその裏。倍率100%、両面印刷は長辺とじ)
- 作り直す: `node tools/render-cards.cjs`(Playwright が必要。`art` で絵と寸法だけ、`print` でPDFと1枚ずつのPNGだけ)。モデルの形を変えたら実行する。技カードの絵は `node tools/render-waza.cjs`

虫カードの裏の寸法は強さの設定値ではなく、静止した姿勢のモデルを `tools/measure.cjs` で測った値です。全長は角か大アゴの先から腹端までの前後の長さ、角・アゴは複眼の間から先端までの直線、前脚は節の長さの合計(付け根から爪)、高さは床から一番高い所まで。モデルの厚みや脚の長さには推定が含まれるため、標本の実測値ではありません。

産地は [GBIF](https://www.gbif.org/) の国別の観察記録(2026年12月30日)で確かめました。「オーストラリア最大」は [Wikipedia](https://en.wikipedia.org/wiki/Phalacrognathus_muelleri) によります。ほかの説明の出典は次の節にあります。

### 形の根拠

文献の検索結果で確認した点:

- カブトムシ: 頭角は先が二度、胸角は一度分かれ([Scientific Reports](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229555))、頭角の断面は三角形に近い([Science News](https://www.sciencenews.org/blog/wild-things/rhinoceros-beetles-horn-shape-reflects-fighting-style))。体長は角を除き30〜54mm([Honda 生きもの図鑑](https://www.honda.co.jp/outdoor/knowledge/adventure/picture-book/kabutomushi/))、頭角は体長の1/3〜2/3。触角は先端3節が片状([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Key/Dynastinae-key.pdf))
- ノコギリクワガタ: 大型オスは長く大きく湾曲した大アゴを持ち、体は赤褐色から黒褐色([Honda 生きもの図鑑](https://www.honda.co.jp/outdoor/knowledge/adventure/picture-book/nokogirikuwagata/))。オスの体長は約25.8〜74.7mm。鞘翅長19.7mmより大きい個体が大型([北海道大学](https://www.agr.hokudai.ac.jp/gs/master/2019/19033203.pdf))
- オウゴンオニクワガタ: 金色の光沢を持ち、体長は約4〜8cm([Insect Wiki](https://insects.fandom.com/wiki/Allotopus)、愛好家が編集)。オスの後脚の脛節には、主な棘の上に小さな棘が2本ある([1894年の記載論文](https://www.zobodat.at/pdf/Deutsche-Ent-Zeitschrift_1894_0161-0167.pdf)、文字認識の乱れあり)。真上から見た体の比率、翅の輪郭、大アゴの線と先の形、小楯板、脛節と符節の長さと色、頭と前胸のくぼみ、触角、地金の色は、オスの標本写真1枚を測って合わせた(写真はリポジトリに含めない)。全長を約7cmと仮定した比率で、実測値ではない
- ゴロファ・ポルテリ(ノコギリタテヅノカブト): 頭角は長く反り返って縁に歯が並び、胸角はさらに細長くほぼ垂直で、滑らかで前面に金色の毛が密生する。前脚の脛節と符節が極端に長い。戦うときは頭角を下げて相手の下に差し込み、前脚で相手の脚をかき外した直後に頭をはね上げる([Eberhard 1977](https://groups.csail.mit.edu/mac/projects/psyche/84/84-292.html)、文字認識の乱れあり)。頭角の断面は円形([PNAS 2014](https://www.pnas.org/doi/10.1073/pnas.1409585111)、検索結果の要約で確認)。体の比率、角の曲線、前脚の長さ、小楯板、地金の色は、[ネブラスカ大学の標本画像](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Golofa/G-porteri/G-porteri.html)のオス(真上・斜め・真横)を測って合わせた(画像はリポジトリに含めない)。角の先から腹端までの約6.5cmは[販売店の表記](https://insectdesigns.com/products/golofa-porteri-peru)による
- ヘラクレスオオカブト: 前胸がすぼまって長い胸角になり、下側に黄褐色の毛と、付け根から離れた1対の歯がある。頭角の上側の歯の数は個体で変わる。オスの上翅はオリーブ色で、湿ると黒くなる([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Dynastes/D-hercules/Dhercules.html))。大型オスは体(上翅)平均48mmに対して前胸と胸角が78mm、最大の個体は142mm。複眼の途中まで棒が横切る。戦うときは角で相手をはさみ、腹端と後脚だけで立つほど体を起こし、残る4本の脚を宙に伸ばして2〜8秒支えてから、たたきつけるか運び去る([Beebe 1947](https://archive.org/details/biostor-194274))。体の比率、2本の角の曲線と歯、上翅の輪郭と色は、同大学のオスの標本画像(真上・真横)を測って合わせた(画像はリポジトリに含めない)。全長13.5cmは大型の個体を想定した値で、この標本の実測ではない
- コーカサスオオカブト: 大型オスの平均は体長(角を除く)74.8mm、頭角44.6mm。頭角は棒状で、アトラスのスプーン状の頭角と区別でき、胸の両脇の点刻が粗く目立つ([Kawano 2002](https://typeset.io/pdf/character-displacement-in-giant-rhinoceros-beetles-2ln9xd4fcc.pdf)、アトラスと同じ場所にすむ集団の値)。頭角の小さな歯もアトラスとの違い、オスの全長は90〜130mm([Wikipedia](https://en.wikipedia.org/wiki/Chalcosoma_chiron))。頭角と2本の胸角で相手をはさみ、枝から投げ落とす([同属のモーレンカンプの記事](https://en.wikipedia.org/wiki/Moellenkampi_beetle)、コーカサスでの観察記録は見つかっていない)。体の比率、角の曲線、脚の長さ、色は、iNaturalistのオスの写真を測って合わせた(真上 [373924997](https://www.inaturalist.org/observations/373924997)、[287893653](https://www.inaturalist.org/observations/287893653)、[287928875](https://www.inaturalist.org/observations/287928875)、真横 [344092957](https://www.inaturalist.org/observations/344092957)、角の歯 [413804718](https://www.inaturalist.org/observations/413804718)、いずれもCC BY-NC 4.0)。別々の個体を組み合わせた比率で、写真はリポジトリに含めない。全長約10.8cmは、体長を7.5cmとして比率から求めた値
- ギラファノコギリクワガタ: クワガタで最大級の種で、最大は約120mm、大アゴは体の約半分([Wikipedia](https://en.wikipedia.org/wiki/Prosopocoilus_giraffa)、検索結果の要約で確認)。真上から見た比率(大アゴ、頭、前胸、上翅の長さと幅)、大アゴの線、大きな内歯の位置、先の小さな歯、前胸のとげは、iNaturalistのオスの写真を測って合わせた([観察327505682](https://www.inaturalist.org/observations/327505682)、[328476262](https://www.inaturalist.org/observations/328476262)、[109993025](https://www.inaturalist.org/observations/109993025)、いずれもCC BY-NC 4.0)。大アゴの上下の反りと体の薄さは横からの写真による([104334727](https://www.inaturalist.org/observations/104334727)、[36154122](https://www.inaturalist.org/observations/36154122)、同)。写真は測定だけに使い、リポジトリには入れていない。大アゴの歯の位置は産地と個体で大きく変わり、このモデルは大きな内歯が中ほどより先にある型
- エレファスゾウカブト: オスは前胸と上翅がビロード状の毛に覆われ、前胸の前の両すみは前と外へ角のように張り出し、先は内へ曲がらない。前脚の脛節は弓なりに曲がる。メキシコ南部からベネズエラに分布し、夜、交差させた前脚の脛節をはさみのように使って小枝を切り、出た樹液を吸う([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Megasoma/Megasoma%20elephas/Melephas.html))。成虫は7〜12cm、知られている最大のオスは角を含め13.7cm([Wikipedia](https://en.wikipedia.org/wiki/Elephant_beetle)、検索結果の要約で確認)。体の比率、角と突起の曲線、前胸の角、脚の反り、色は、iNaturalistのオスの写真を測って合わせた(真上 [417051820](https://www.inaturalist.org/observations/417051820)、[416384643](https://www.inaturalist.org/observations/416384643)、[416406546](https://www.inaturalist.org/observations/416406546)、[410189588](https://www.inaturalist.org/observations/410189588)、横 [361725257](https://www.inaturalist.org/observations/361725257)、[339077886](https://www.inaturalist.org/observations/339077886)、正面 [388994105](https://www.inaturalist.org/observations/388994105)、角の突起 [387419425](https://www.inaturalist.org/observations/387419425)、いずれもCC BY-NC 4.0)。別々の個体を組み合わせた比率で、写真はリポジトリに含めない。毛の色は個体で灰色がかった黄土色から赤褐色まで変わる。全長約10.8cmは上の範囲に収まる値で、測った個体の実寸ではない
- ミヤマクワガタ: オスは42〜63mmほどで、頭部の出っ張りと、体の表の金色から褐色の毛が特徴([富士市](https://www2.city.fuji.shizuoka.jp/kankyomap/image/pdf/kouchuu/miyamakuwagata.pdf))。頭の後ろの耳状突起はオスだけにあって大きな個体ほど目立ち、毛はぬれると黒く見え、腿節の長い紋が学名の由来になっている([ウィキ記事の転載](https://ja.wikid.org/%E3%83%9F%E3%83%A4%E3%83%9E%E3%82%AF%E3%83%AF%E3%82%AC%E3%82%BF)、検索結果の要約で確認)。樹液の場所では、小さいノコギリクワガタが大きいミヤマクワガタに勝ちやすいという研究がある([北海道大学の論文の中の紹介](https://eprints.lib.hokudai.ac.jp/dspace/bitstream/2115/70019/1/Correlated%20trait%20evolution%20AESA%202nd%20rev%20submission.pdf)、検索結果の要約で確認。このゲームの数には使っていない)。体の比率、大アゴの線と歯、頭の板の形、脚の長さ、腿節の紋、色は、iNaturalistのオスの写真を測って合わせた(真上 [381867616](https://www.inaturalist.org/observations/381867616)、[389973729](https://www.inaturalist.org/observations/389973729)、[378915422](https://www.inaturalist.org/observations/378915422)、頭 [379109787](https://www.inaturalist.org/observations/379109787)、[379109553](https://www.inaturalist.org/observations/379109553)、斜めと腹側 [379109517](https://www.inaturalist.org/observations/379109517)、381867616、いずれもCC BY 4.0)。別々の個体を組み合わせた比率で、写真はリポジトリに含めない。全長約6.8cmは大型のオスを想定した値で、測った個体の実寸ではない
- ゴライアスオオツノハナムグリ: オスは体長50〜110mm、頭にY字の角を持ち、餌場や相手をめぐる争いで、てこのように使う。頭は白っぽく、前胸に黒い縦縞が並ぶ([Wikipedia](https://en.wikipedia.org/wiki/Goliathus_goliatus)、検索結果の要約で確認)。ハナムグリ亜科の多くは、上翅を閉じたまま、後ろばねを出して飛ぶ([Wikipedia](https://en.wikipedia.org/wiki/Elytron))。体重は、成虫で70〜100gとする[ギネス世界記録](https://www.guinnessworldrecords.com/world-records/444921-heaviest-adult-beetle)と、最大45gほどとする[フロリダ大学の昆虫記録集](https://entnemdept.ufl.edu/walker/ufbir/chapters/chapter_30.shtml)で大きく違うため(どちらも検索結果の要約で確認)、カードには「最大級の体」とだけ書いた。真上の輪郭、縞の形、小楯板、上翅の白い帯は、オスの標本写真1枚を測って合わせた([ルクセンブルク国立自然史博物館 MNHNL89483](https://www.gbif.org/occurrence/6362379554)、CC0)。横顔、頭と角の形、脚の色と毛は、GBIFにあるiNaturalistの生体写真に合わせた([6321213466](https://www.gbif.org/occurrence/6321213466)、[6868974959](https://www.gbif.org/occurrence/6868974959)、どちらもCC BY 4.0)。写真はリポジトリに含めない。上翅の色と前胸の縞は個体で大きく変わる。全長約9.4cmは角を含む値で、上の体長の範囲から決めた。標本の実寸ではない
- パラワンオオヒラタクワガタ: オオヒラタクワガタの19の変種の中で最も長くなり、オスは大アゴを含めて32.0〜111.3mm。パラワン島だけにすみ、つやの少ない黒で、大アゴの内側に小さな歯が並び、根元近くに大きな歯が1対ある。樹液を吸い、オスは気が荒く、メスを傷つけることがある([飼育家の資料](https://www.beetlebreeding.ch/archiv/dtpbreeding.htm))。真上から見た比率(大アゴ、頭、前胸、上翅の長さと幅)、大アゴの線、歯の位置と数、前胸の縁、触角は、パラワン島の生体のオスの写真を測って合わせた([GBIF 5838121511](https://www.gbif.org/occurrence/5838121511)、[4039444779](https://www.gbif.org/occurrence/4039444779)、どちらもiNaturalistの観察、CC BY-NC 4.0)。体の厚みと脚は、同じ種の別の産地の写真による([6179591727](https://www.gbif.org/occurrence/6179591727)、[6352312354](https://www.gbif.org/occurrence/6352312354)、どちらもCC BY 4.0)。写真は測定だけに使い、リポジトリには入れていない。全長約8.7cmは、上の範囲から決めた大きさで、写真の個体の実寸ではない
- ゴホンヅノカブト: オスの体長は60〜96.5mm、平均は7cmほど。アッサムからインドシナ半島にかけて分布し、竹林にすんで新芽の汁を吸う。頭に1本、胸に4本の角を持つが、おとなしい。脚は長く、上翅はクリーム色で、死ぬと褐色になる([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%82%B4%E3%83%9B%E3%83%B3%E3%83%85%E3%83%8E%E3%82%AB%E3%83%96%E3%83%88)。出典が足りないと注記のある記事)。真上と真横から見た比率、5本の角の線と太さ、前胸と上翅の輪郭、脚の長さは、中国で撮られた同じ1匹の写真を測って合わせた([GBIF 6130847238](https://www.gbif.org/occurrence/6130847238)、iNaturalistの観察、CC BY-NC 4.0)。写真は測定だけに使い、リポジトリには入れていない。全長約8.6cmは、上の範囲から決めた大きさで、写真の個体の実寸ではない
- タランドゥスツヤクワガタ(日本語版Wikipediaの見出しは「タランドゥスオオツヤクワガタ」): オスは45.5〜91.5mmで、アフリカの西部から中部にすむ。大アゴは中央でC字に曲がり、先が三つ又。頭の前の縁にY字の隆起がある。はさむ力は大型のヒラタクワガタ以上とされる。前胸と頭をこすり合わせて「ギュー」と鳴き、さわると全身を細かくふるわせておどす。体にはエナメルのような黒いつやがある([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%82%BF%E3%83%A9%E3%83%B3%E3%83%89%E3%82%A5%E3%82%B9%E3%82%AA%E3%82%AA%E3%83%84%E3%83%A4%E3%82%AF%E3%83%AF%E3%82%AC%E3%82%BF))。真上から見た比率は、ベルギー王立自然史博物館の標本写真を測って合わせた([RBINS Virtual Collections](https://virtualcollections.naturalsciences.be/virtual-collections/entomology/coleoptera/lucanidae/mesotopus-tarandus-swederus-1787)、CC BY-NC-ND)。横と斜めは、iNaturalistの観察写真に合わせた([GBIF 2634241361](https://www.gbif.org/occurrence/2634241361)、[2634002373](https://www.gbif.org/occurrence/2634002373)、[1944373214](https://www.gbif.org/occurrence/1944373214)、[1671721217](https://www.gbif.org/occurrence/1671721217))。写真は測定だけに使い、リポジトリには入れていない。全長約8.5cmは大型のオスとして決めた値で、この標本の実測ではない
- メタリフェルホソアカクワガタ: スラウェシ島とその周辺の島々の低地にすみ、オスの大アゴは体長の半分以上になることがある。昼に活動し、低木の新芽を傷つけて汁を吸う。最大は100mmで、原名亜種では80mmの個体の写真がある。「争いを好まない」と書かれている([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%83%A1%E3%82%BF%E3%83%AA%E3%83%95%E3%82%A7%E3%83%AB%E3%83%9B%E3%82%BD%E3%82%A2%E3%82%AB%E3%82%AF%E3%83%AF%E3%82%AC%E3%82%BF))。英語版は、オスは26〜100mmで、オスどうしは大アゴで押し合い、負けると木から落とされると書く([Cyclommatus metallifer](https://en.wikipedia.org/wiki/Cyclommatus_metallifer))。気性の書き方が食い違うため、カードには載せていない。真上から見た比率と色は標本の写真を測って合わせた([GBIF 2242826385](https://www.gbif.org/occurrence/2242826385)、CC BY 4.0)。横と斜めは生きた個体の写真に合わせた([3457071616](https://www.gbif.org/occurrence/3457071616)、[6953314365](https://www.gbif.org/occurrence/6953314365)、[4904312335](https://www.gbif.org/occurrence/4904312335)、CC BY-NC)。写真は測定だけに使い、リポジトリには入れていない。全長約8.1cmは、日本語版にある80mmの個体に合わせた値で、この標本の実測ではない
- グラントシロカブト: 背面は淡い鼠色か、茶色がかった乳白色で、上翅に不ぞろいな黒い紋がある。近縁のティティウスより頭角と中央の胸角が細長く、胸角の付け根の1対の突起は短い。オスは35〜85mm(胸角を含む)、飼育の最大は89.1mm。アメリカ南西部とメキシコ北西部にすみ、トネリコの仲間の樹液に集まる([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%82%B0%E3%83%A9%E3%83%B3%E3%83%88%E3%82%B7%E3%83%AD%E3%82%AB%E3%83%96%E3%83%88))。湿度が高いと上翅が黒く見えることがあり、トネリコの枝の皮をはいで汁を吸う([Dynastes grantii](https://en.wikipedia.org/wiki/Dynastes_grantii))。真上から見た比率は、アリゾナ州立大学の目盛つき標本写真を測って合わせた([GBIF 1455608766](https://www.gbif.org/occurrence/1455608766)、[1455609085](https://www.gbif.org/occurrence/1455609085))。横から見た角の曲がり、目の位置、頭と前胸の間を埋める淡い金色の毛と、体の色は、生きた個体の写真に合わせた([4936347468](https://www.gbif.org/occurrence/4936347468)、[6567034023](https://www.gbif.org/occurrence/6567034023)、[4935718802](https://www.gbif.org/occurrence/4935718802)、[6499170327](https://www.gbif.org/occurrence/6499170327)、CC BY-NC)。写真は測定だけに使い、リポジトリには入れていない。全長約7cmは35〜85mmの範囲で選んだ値で、写真の標本の大きさではない
- オオクワガタ: 日本や朝鮮半島にすむ亜種の学名は *Dorcus hopei binodulosus*。オスは野生で21.0〜76.6mm、飼育では最大94.1mm。全身が黒く、大型のオスはつやがなく、小型ほど光沢がある。大アゴは太く弓なりに曲がり、内側に斜め上を向く大きな内歯が1対あり、先にも小さな歯がある。大型ほど内歯は前寄りで斜め前を向く。複眼の後ろは角ばって張り出し、前胸の両脇の中央に小さなとがりがある。上翅のすじは大型ではごく弱い。寿命は3〜5年。「黒いダイヤ」の呼び名は1986年の雑誌記事から広まった([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%82%AA%E3%82%AA%E3%82%AF%E3%83%AF%E3%82%AC%E3%82%BF))。英語版も、野生の最大を約76mm、成虫の寿命を3〜5年と書く([Dorcus hopei](https://en.wikipedia.org/wiki/Dorcus_hopei))。木の洞にすみ、物音で隠れることは、日本語版の要約だけで確認した(韓国の個体が木の穴にいる写真はある: GBIF [6885265825](https://www.gbif.org/occurrence/6885265825))。真上から見た形は、大型の標本の写真([6871496216](https://www.gbif.org/occurrence/6871496216))を測って合わせた。横から見た厚み、つや、脚の構えは、別の個体の写真に合わせた([6441617011](https://www.gbif.org/occurrence/6441617011)、[4405157446](https://www.gbif.org/occurrence/4405157446)、[6422068556](https://www.gbif.org/occurrence/6422068556)、[6333930735](https://www.gbif.org/occurrence/6333930735)、[5230967615](https://www.gbif.org/occurrence/5230967615)、どれもCC BY-NC)。写真は測定だけに使い、リポジトリには入れていない。全長約7.3cmは、野生の範囲から選んだ値
- ネプチューンオオカブト: オスの全長は80〜165mmで、ヘラクレスオオカブトに次いで世界で2番目に長いカブトムシ。光沢のある黒い体で、頭角も胸角も細長く、頭角は甲虫で最も長いとされる。頭角には、やや長い突起が1本と、小さなのこぎり状の突起がある。胸角の付け根の両脇に1対の突起があり、胸角の下にはだいだい色のブラシ状の毛が生える。オスの符節は、同じ属の他の種より短く、先が太い。コロンビア、エクアドル、ペルー北部のアンデス山脈ぞいの熱帯雨林と、ベネズエラ(亜種 *rouchei*)にすむ。学名はローマの海の神ネプトゥーヌスから([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%83%8D%E3%83%97%E3%83%81%E3%83%A5%E3%83%BC%E3%83%B3%E3%82%AA%E3%82%AA%E3%82%AB%E3%83%96%E3%83%88))。英語版は大きさを12〜15.5cmと書く([Dynastes neptunus](https://en.wikipedia.org/wiki/Dynastes_neptunus))。両脇の短い角と、オスの前脚の符節の先が太いことは[ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Scarabaeidae/Dynastinae/Dynastinae-Tribes/Dynastini/Dynastes/D-neptunus/Dneptunus.html)でも確かめた。真上と真横から見た形は、同じページの標本画像を測って合わせた。色とつや、脚の構えは、写真に合わせた(GBIF [4600019655](https://www.gbif.org/occurrence/4600019655)、[4130072734](https://www.gbif.org/occurrence/4130072734)、[4945619360](https://www.gbif.org/occurrence/4945619360)、[3030122911](https://www.gbif.org/occurrence/3030122911)、CC BY-NC)。写真は測定だけに使い、リポジトリには入れていない。全長約13.5cmは、上の範囲から選んだ値
- ヒジリタマオシコガネ(スカラベ): 体長は1.9〜4.0cmで、全身が黒い。頭に放射状の6つの突起、前脚の脛節に4つずつの突起があり、前脚の先には目立った符節がない。南ヨーロッパ、北アフリカ、西アジアの砂丘や湿地にすむ。動物のふんで玉を作って転がし、埋めて食べる。古代エジプトでは、太陽を転がす神ケプリのしるしとされた([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%83%92%E3%82%B8%E3%83%AA%E3%82%BF%E3%83%9E%E3%82%AA%E3%82%B7%E3%82%B3%E3%82%AC%E3%83%8D)、[Scarabaeus sacer](https://en.wikipedia.org/wiki/Scarabaeus_sacer))。玉は、逆立ちして後ろ脚で転がす([スカラベ](https://ja.wikipedia.org/wiki/%E3%82%B9%E3%82%AB%E3%83%A9%E3%83%99))。真上から見た比率は写真2枚を測って合わせた([GBIF 5759905645](https://www.gbif.org/occurrence/5759905645)、[5230375361](https://www.gbif.org/occurrence/5230375361)、CC BY-NC)。背中の高さと頭の傾きは横からの写真([5830931118](https://www.gbif.org/occurrence/5830931118)、CC BY-NC)、顔は[6499750586](https://www.gbif.org/occurrence/6499750586)(CC BY-NC)と[4424313797](https://www.gbif.org/occurrence/4424313797)(CC BY 4.0)に合わせた。写真は測定だけに使い、リポジトリには入れていない。体長約3.3cmは上の範囲から選んだ値
- ゲストロテナガコガネ: オスの前脚がとても長い。幼虫は広葉樹の老木の洞にたまった腐植土を食べて育つ。分布はインド、ミャンマー、ベトナム、タイ、ラオス、カンボジア、中国([Wikipedia日本語版](https://ja.wikipedia.org/wiki/%E3%83%86%E3%83%8A%E3%82%AC%E3%82%B3%E3%82%AC%E3%83%8D))。英語版は分布をインド北東部、ミャンマー、タイ、ベトナムとし、この仲間が灯りに集まると書く([Cheirotonus](https://en.wikipedia.org/wiki/Cheirotonus))。中国では1989年から国家二級の保護動物([ミトコンドリアゲノムの論文](https://pmc.ncbi.nlm.nih.gov/articles/PMC7748436/))。日本では、ヤンバルテナガコガネを除くテナガコガネの全種が特定外来生物で、輸入が禁止されている(同じ日本語版の記事)。真上と真横から見た比率、前脚の長さと反り、先の棘と内側の歯、上翅の点の列は、写真を測って合わせた([GBIF 6869649371](https://www.gbif.org/occurrence/6869649371) 定規つき、[6498442967](https://www.gbif.org/occurrence/6498442967)、[6412967571](https://www.gbif.org/occurrence/6412967571)。iNaturalistの観察、CC BY-NC 4.0)。写真は測定だけに使い、リポジトリには入れていない。全長約5.8cmは、定規つきの写真から測った
- ニジイロクワガタ: オスの体長は24〜70mm([Wikipedia](https://en.wikipedia.org/wiki/Phalacrognathus_muelleri)、検索結果の要約で確認)。真上から見た体の比率、大アゴの長さと二又の先、前胸と上翅の輪郭、脚の長さは、iNaturalistの大型オスの写真1枚を測って合わせた([観察208252197](https://www.inaturalist.org/observations/208252197)、CC BY 4.0)。大アゴの反り、付け根の歯、前胸の高さ、色の並びは、斜めと横の写真から見積もった(同観察と[255978406](https://www.inaturalist.org/observations/255978406)、[342155849](https://www.inaturalist.org/observations/342155849))。写真はリポジトリに含めない。全長7.0cmは記録の上限に合わせた値で、この個体の実測ではない
- クワガタムシ科: 触角は10節で「く」の字に折れ、符節は5節、前脚の脛節は外側に歯を持つ([ネブラスカ大学](https://unsm-ento.unl.edu/Guide/Scarabaeoidea/Lucanidae/Lucanidae-Overview/Lucanidaeinfo.html))

一般的な知識と見た目で決めた点(実測値ではない): オオクワガタの戦い方(はさんで持ち上げる動きは、ほかのクワガタと同じ形を当てた。速さと高さは創作)、触角の節の太さ、脛節のとげの数と並び、体の厚み、毛の色と量、腹側と口の形、つやの強さ、ネプチューンの戦い方(近縁のヘラクレスの「角ではさむ」を当てた。左右に振る動きと速さは創作)、前胸の細かい点の1つずつの並び、体の厚み、毛の色と量、腹側と口の形、つやの強さ、ヒジリタマオシコガネの戦い方(玉を取り合うことがあるという記述から、頭ですくって放り投げる動きを創作した)、くぼみの1つずつの並び、上翅のすじの濃さ、体の厚み、毛の色と量、腹側と口の形、つやの強さ、グラントの戦い方(近縁のヘラクレスの「角ではさむ」を当てた。グラント自身の闘争の記録は見つけられていない)、斑点の1つずつの形と並び、体の厚み、毛の色と量、つやの強さ、メタリフェルの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、大アゴの反りの高さ、体の厚み、腹側と口の形、金属光沢の強さ、タランドゥスの戦い方(クワガタ一般の「はさむ」に、体をふるわせる習性を足した)、脚のとげの数、毛の色と量、腹側と口の形、つやの強さ、ゲストロテナガコガネの戦い方(長い前脚の使いみちを書いた資料を読めていないため、抱えて投げる動きはゲームのための創作)、上翅の点の1つずつの形、体の厚み、腹側と口の形、つやの強さ、ゴホンヅノの戦い方(カブトムシ一般の「角ですくって投げる」を当てた。記事では好戦的でないとされる)、上翅の模様の濃さ、腹側と口の形、つやの強さ、パラワンの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、動きの速さと角度、腹側と口の形、つやの強さ、ゴライアスのこじ上げる動きの速さと角度、角の先の太さ、体の厚み、触角と口の形、腹側の形、ミヤマクワガタの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、頭の板の高さ、毛の細かい模様、口の形、動きの速さと角度、エレファスゾウカブトの戦い方(種ごとの観察記録を読めていないため、カブトムシ一般の「頭角を差し込んで突き上げる」を当てた)、動きの速さと角度、腹側の形、触角と口の形(ヘラクレスと共通の部品)、毛の細かい模様、ギラファの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、腹側と口の形、動きの速さと角度、コーカサスの投げる動きの速さと角度、上翅の光沢の材質、腹側の形、頭と触角と口の形(ヘラクレスと共通の部品)、ニジイロクワガタの戦い方(クワガタ一般の「はさんで持ち上げる」を当てた)、上翅の膜の厚さと屈折率、体の厚み、腹側の形、ヘラクレスの脚の長さと角度、頭と触角と口の形、黒斑の位置、動きの速さ、ゴロファの立ち姿と脚の角度、頭角の歯の数、動きの速さ、口まわりと腹側の形、オウゴンオニクワガタの大アゴの反り上がり、体の厚み、くぼみの深さ、腿節の長さ(真上の写真では分からない)、各部の幅と厚み、脚の長さと角度、歯や棘の数と位置、上翅の条溝、毛、色の細部。
