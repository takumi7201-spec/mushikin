// 樹液番付カードの内容。虫カード(CARDS)と技カード(ARTS)に分かれる。
// 寸法は sizes.js(tools/render-cards.cjs がモデルから測って書き出す)
// stat: 体力と、グー・チョキ・パーで勝った時に与えるダメージ。対戦用の設定で、実際の虫の強さではない
// name: 名前の行  glow/main/deep: 背景の中心・中間・外側の色  tint: 名前の字の上半分と下半分の色  metal: 枠の色  rim: 虫の縁に当てる光
const CARDS = [
  { id: 'kabuto', stat: { life: 100, goo: 20, choki: 25, par: 15 }, seed: 11, name: ['カブトムシ'], latin: 'Trypoxylus dichotomus', glow: '#fff0a0', main: '#ff6a1a', deep: '#7a0a10', tint: ['#ffe95c', '#ff9d00'], metal: ['#ffd24a', '#a34a00'], rim: '#ffd9a0', from: '日本、台湾、中国、朝鮮半島など', fact: '頭の角は先が二度枝分かれする。相手の下へ差し入れ、はね上げる。', art: { t: .5, az: .5, pol: 1.4, near: 1.75, roll: .16, rect: [.1, .045, 1.04, .575] } },
  { id: 'noko', stat: { life: 95, goo: 25, choki: 15, par: 20 }, seed: 24, name: ['ノコギリ', 'クワガタ'], latin: 'Prosopocoilus inclinatus', glow: '#e2fff0', main: '#12c39a', deep: '#00343f', tint: ['#eafff2', '#27e0a4'], metal: ['#a8ffe2', '#04705f'], rim: '#c8fff0', from: '日本、朝鮮半島など', fact: '大きなオスほど、大アゴが長く、強く曲がる。', art: { t: .36, az: .3, pol: 1.2, near: 1, roll: .2, rect: [.05, .05, 1.0, .545] } },
  { id: 'ougon', stat: { life: 100, goo: 30, choki: 15, par: 15 }, seed: 37, name: ['オウゴンオニ', 'クワガタ'], latin: 'Allotopus rosenbergi', glow: '#b8f1ff', main: '#1a6ff0', deep: '#06124f', tint: ['#fff6b8', '#f2b200'], metal: ['#ffe27a', '#8a5a00'], rim: '#cfeaff', from: 'インドネシア(ジャワ島)', fact: '体も脚も金属のような黄金色。大アゴの先は二又に分かれる。', art: { t: .5, az: .5, pol: 1.4, near: 1.1, roll: .2, rect: [.05, .05, 1.1, .565] } },
  { id: 'golofa', stat: { life: 90, goo: 20, choki: 30, par: 15 }, seed: 41, name: ['ゴロファ・', 'ポルテリ'], latin: 'Golofa porteri', glow: '#fbffb0', main: '#62c61e', deep: '#073d1c', tint: ['#fdffa8', '#a4e81c'], metal: ['#e6ff8a', '#2f7a10'], rim: '#f6ffc0', from: 'コロンビアなど南米北部', fact: '長い前脚で相手の脚を払い、すぐに角ではね上げる。', art: { t: .5, az: .75, pol: 1.4, near: 1.05, roll: .2, rect: [.1, .045, 1.04, .575] } },
  { id: 'hercules', stat: { life: 105, goo: 15, choki: 20, par: 25 }, seed: 58, name: ['ヘラクレス', 'オオカブト'], latin: 'Dynastes hercules', glow: '#fffbd0', main: '#f5b80a', deep: '#5e2600', tint: ['#ffffff', '#ffd21c'], metal: ['#fff0a0', '#9a6200'], rim: '#fff4d0', from: '中南米、カリブの島々', fact: '2本の角で相手をはさみ、体を起こして2〜8秒も持ち上げる。', art: { t: .37, az: .3, pol: 1.24, near: 1, roll: .24, rect: [.03, .045, 1.08, .57] } },
  { id: 'niji', stat: { life: 95, goo: 15, choki: 20, par: 30 }, seed: 63, rainbow: true, name: ['ニジイロ', 'クワガタ'], latin: 'Phalacrognathus muelleri', glow: '#ffffff', main: '#35b8ff', deep: '#24104f', tint: ['#ffffff', '#ff7ad0'], metal: ['#ffd0f4', '#3a78d8'], rim: '#ffffff', from: 'オーストラリア北東部など', fact: 'オーストラリア最大のクワガタ。見る角度で色が変わる。', art: { t: .5, az: .62, pol: 1.3, near: 1.1, roll: .2, rect: [.08, .045, 1.08, .575] } },
  { id: 'caucasus', stat: { life: 90, goo: 25, choki: 25, par: 15 }, seed: 75, name: ['コーカサス', 'オオカブト'], latin: 'Chalcosoma chiron', glow: '#ffe3ea', main: '#f0245a', deep: '#3d0322', tint: ['#ffffff', '#ff8fa8'], metal: ['#ffc4d0', '#8a0f38'], rim: '#ffe0e8', from: 'マレー半島、ジャワなど', fact: '長い3本の角と、短い1本の角。頭の角の小さな歯が目印。', art: { t: .5, az: .5, pol: 1.45, near: 1, roll: .2, rect: [.18, .04, .86, .6] } },
  { id: 'giraffa', stat: { life: 100, goo: 15, choki: 25, par: 20 }, seed: 86, name: ['ギラファ', 'ノコギリクワガタ'], latin: 'Prosopocoilus giraffa', glow: '#f3e0ff', main: '#8b3df2', deep: '#1c0548', tint: ['#ffffff', '#c9a0ff'], metal: ['#e4ccff', '#4a1a98'], rim: '#ecdcff', from: 'インド、東南アジアなど', fact: 'クワガタでは世界最大級。大アゴだけで全長の約4割もある。', art: { t: .3, az: .55, pol: .95, near: 1.1, roll: 1.3, rect: [.05, .05, 1.08, .575] } },
  { id: 'elephas', stat: { life: 105, goo: 25, choki: 15, par: 20 }, seed: 97, name: ['エレファス', 'ゾウカブト'], latin: 'Megasoma elephas', glow: '#ffffff', main: '#8ba3c2', deep: '#0d1629', tint: ['#ffffff', '#a9c0dc'], metal: ['#f4f8fd', '#46566e'], rim: '#eef5fd', from: 'メキシコ南部〜南米北部', fact: '黒い体を細かい毛がビロードのように覆う。前脚で枝を切り、樹液を吸う。', art: { t: .46, az: .76, pol: 1.08, near: 1.05, roll: .2, rect: [.05, .05, 1.0, .575] } },
];
// 三すくみ。beats: 勝てる相手の手  why: 勝つわけ
const HANDS = {
  goo: { name: 'グー', act: '押し', beats: 'choki', why: '構える前に押し切る', color: ['#ffd0a0', '#ff5a1f', '#6e1400'] },
  choki: { name: 'チョキ', act: 'かち上げ', beats: 'par', why: '踏ん張る相手をすくい上げる', color: ['#d4ffb0', '#35b52a', '#053f14'] },
  par: { name: 'パー', act: 'ふんばり', beats: 'goo', why: '突進を受け止めて返す', color: ['#bfe4ff', '#2c7cf0', '#081c66'] },
};
// 技カード。id は waza.js の技。hand の手で勝った時、樹液が cost 滴あれば技が出て、ダメージに power を足す。at: 絵にする場面の秒数  aim zoom: 切り取る中心と拡大率(省けば中央、1.3倍)
const ARTS = [
  { id: 'kinkui', hand: 'goo', cost: 1, power: 15, at: 1.8 }, { id: 'kusanagi', hand: 'goo', cost: 1, power: 15, at: .98, aim: [.52, .46] }, { id: 'marunoko', hand: 'goo', cost: 3, power: 40, at: 1.95 }, { id: 'ryusei', hand: 'goo', cost: 3, power: 40, at: 1.98, aim: [.33, .34] }, { id: 'kazan', hand: 'goo', cost: 4, power: 55, at: 2.72, aim: [.42, .4] }, { id: 'wakatake', hand: 'goo', cost: 2, power: 25, at: 1.84, zoom: 1.2 },
  { id: 'gachirin', hand: 'choki', cost: 1, power: 15, at: 1.2 }, { id: 'mitsumata', hand: 'choki', cost: 2, power: 25, at: 2.42, aim: [.5, .42] }, { id: 'tenrai', hand: 'choki', cost: 3, power: 40, at: 2.45, aim: [.5, .4] }, { id: 'senju', hand: 'choki', cost: 3, power: 40, at: 1 }, { id: 'tsukitachi', hand: 'choki', cost: 4, power: 55, at: 2.43, zoom: 1 }, { id: 'otedama', hand: 'choki', cost: 1, power: 15, at: 1.9, aim: [.52, .44], zoom: 1.25 },
  { id: 'uzushio', hand: 'par', cost: 1, power: 15, at: 1.9 }, { id: 'nijibashi', hand: 'par', cost: 1, power: 15, at: 1.68, aim: [.46, .52], zoom: 1.12 }, { id: 'dandangai', hand: 'par', cost: 2, power: 25, at: 1.8 }, { id: 'nanairo', hand: 'par', cost: 3, power: 40, at: 3 }, { id: 'hoshikudaki', hand: 'par', cost: 4, power: 55, at: 3.9 }, { id: 'taizan', hand: 'par', cost: 3, power: 40, at: 1.76, aim: [.46, .46], zoom: 1.15 },
];
const HOME = 5; // 本家: 技の持ち主の虫が使うと増えるダメージ
const STATS = [['life', '体力'], ['goo', 'グー'], ['choki', 'チョキ'], ['par', 'パー']];
const ITEMS = [['length', '全長'], ['weapon', '角・アゴ'], ['leg', '前脚'], ['height', '高さ']];
const LIFE = { w: 63, h: 75, px: 20, top: 3 }; // 裏の実物大の窓(mm)、1mmの画素数、はみ出す虫の上の余白(mm)
if (typeof module !== 'undefined') module.exports = { CARDS, HANDS, ARTS, HOME, STATS, ITEMS, LIFE };
