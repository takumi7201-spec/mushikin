// 必殺技の内容と、時刻から2匹の位置・向き・姿勢を求める計算。画面には依存しない(描くのは waza-stage.js)
// 名前も動きもこのゲームのためのオリジナル。base は、もとにしたプロレス技の一般名
const Waza = (() => {
  const P = Math.PI, EASE = { lin: t => t, in: t => t * t, in3: t => t * t * t, out: t => 1 - (1 - t) ** 2, out3: t => 1 - (1 - t) ** 3, io: t => t * t * (3 - 2 * t), back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, step: () => 0 };

  // 振り付け: [時刻(秒), 変える値, 動き方]。書いた値だけが、1つ前の行の時刻からこの行の時刻までの間に動く。長さの単位はcm、角度はラジアン
  //  x y z: 胴の中心  yaw pitch roll: 向き(pitch は正で前のめり)  lift: 戦う動きの進み具合 0〜1  walk: 歩く  air: 脚をばたつかせる  curl: 脚を畳む  wings: 翅を開く  vis: 見える
  //  hold: 1の間、相手は攻め手の武器に固定。g〜: 武器から見た相手の位置と向き。yd zd: つかんだ相手の高さ・前後位置がこの値になるよう、攻め手の位置を決める  spin: 放した後の回転数
  // tone: 光の色 [中心, まわり](書かなければカードの色)
  // cam: az el dist: 見る点を中心にした方向と距離(az=-π/2 で真横)  lx ly lz: 見る点  fa fd: 攻め手・相手を追う割合
  // fx: [時刻, 演出の種類, 設定]。at は 'A' 'D' か座標。until があるものは続く時間  stop: [時刻, 止める秒数]
  const START = { A: { x: 0, y: 1, z: -8, yaw: 0, pitch: 0, roll: 0, lift: 0, walk: 0, air: 0, curl: 0, wings: 0, vis: 1, size: 1, flat: 1 }, D: { x: 0, y: 1, z: 3.6, yaw: P, pitch: 0, roll: 0, lift: 0, walk: 0, air: 0, curl: 0, wings: 0, vis: 1, size: 1, flat: 1, hold: 0, gx: 0, gy: .9, gz: .9, gyaw: P, gpitch: 0, groll: 0, spin: 0 }, cam: { az: -P / 2, el: .16, dist: 21, lx: 0, ly: 2.6, lz: 0, fa: 0, fd: 0, fov: 38, roll: 0 } };
  const rush = (t = .4, z = -1.2) => [[0, { walk: 1 }], [t, { z, walk: 0, lift: .34 }, 'in']]; // 突進して組み付く
  const down = (t, z, x = 0) => [t, { x, y: 1.25, z, roll: P, pitch: 0, yaw: P * .8, air: .55 }, 'in'];       // あお向けに落ちる
  const LIST = [
    { id: 'gachirin', bug: 'kabuto', kind: 'throw', name: '月輪返し', kana: 'がちりんがえし', base: 'バックドロップ', text: '角ですくい上げ、満月を描くように反り返って後ろの地面へたたきつける。', end: 3.6,
      A: [...rush(), [.75, { lift: .5, y: 1 }, 'out'], [.95, { pitch: -.35, y: 1.6 }], [1.45, { pitch: -2.95, yd: 1.3, z: -2.2 }, 'in'], [2.0, { pitch: -2.95, yd: 1.3, z: -2.2 }], [2.45, { pitch: -P * 2, y: 1, z: 1.5, lift: .3 }], [2.8, { lift: .5 }]],
      D: [[.4, { hold: 1 }], [.7, { air: 1 }], [1.45, { hold: 0 }], [1.7, { y: 3, z: -9.6, spin: 0 }, 'out'], down(1.95, -10.6)],
      cam: [[0, {}], [.6, { dist: 17 }], [1.0, { az: -1.9, ly: 4, dist: 22, lz: -2 }], [1.45, { ly: 3.4, lz: -4, el: .1, roll: .1 }], [2.2, { az: -2.2, dist: 20, lz: -5, ly: 2, roll: 0 }], [3.0, { az: -1.1, lz: -3, dist: 23 }]],
      fx: [[.4, 'hit', { at: 'D', size: .8 }], [.7, 'moon', { at: [0, 8, -4], until: 2.6 }], [.6, 'trail', { who: 'D', until: 1.55, width: 1.7 }], [1.45, 'slam', { at: 'D', size: 1.25 }], [1.95, 'dust', { at: 'D' }], [.95, 'lines', { until: 1.45, amount: .7 }]], stop: [[.4, .1], [1.46, .16]] },

    { id: 'tenrai', bug: 'kabuto', kind: 'super', name: '天雷落とし', kana: 'てんらいおとし', base: '空中からの急降下', text: '空へはね上げた相手を追って飛び、雷をまとった角で、きりもみしながら切り株へ落とす。', end: 5,
      A: [...rush(.35), [.5, { lift: .5, wings: 0, y: 1, pitch: 0 }, 'out'], [.75, { wings: 1, lift: .3, pitch: -.5 }], [1.5, { y: 25, z: .5, pitch: -1.2 }, 'io'], [1.95, { y: 26, zd: 3, pitch: P / 2, roll: 0 }], [2.45, { y: 27, zd: 3, roll: 0, wings: 1 }], [3.05, { yd: 1.5, zd: 3, roll: P * 6, wings: .1 }, 'in'], [3.35, { y: 6, z: 1, roll: P * 6 }], [3.75, { y: 8, z: -2.5, pitch: 0, lift: .3, wings: .8 }, 'out'], [4.15, { y: 1, z: -5, wings: 0 }, 'in'], [4.5, { lift: .5 }]],
      D: [[.42, { y: 1, pitch: 0, air: 0 }], [1.2, { y: 21, z: 3, pitch: -P * 2, air: 1 }, 'out3'], [1.95, { y: 21, pitch: -P * 2 }], [2.0, { hold: 1, gy: 0, gz: 1.5, gpitch: -P / 2 }, 'lin'], [3.05, { hold: 0 }], [3.4, { y: 3.6, z: 4 }, 'out'], down(3.7, 5)],
      cam: [[0, { dist: 19 }], [.42, { dist: 16, fd: 0, ly: 2.6, el: .16 }], [1.0, { fd: 1, ly: 0, dist: 21, el: -.3 }], [1.95, { fd: 1, dist: 17, el: .1, az: -1.2 }], [2.45, { dist: 13, el: -.1, az: -.9, fd: 1, ly: 1 }], [2.95, { dist: 25, el: .16, az: -1.4, fd: 1, ly: 1 }], [3.08, { fd: 0, ly: 4.6, dist: 26, lz: 2 }], [3.4, { ly: 4, dist: 27, lz: 1 }], [4.6, { dist: 22, lz: 0, ly: 2.5, az: -1.1 }]],
      fx: [[.42, 'hit', { at: 'D', size: 1.2 }], [.42, 'trail', { who: 'D', until: 1.2, width: 1.4 }], [.8, 'night', { until: 4.2 }], [1.95, 'bolt', { to: 'A', until: 2.5 }], [2.0, 'hit', { at: 'D', size: .8 }], [2.1, 'aura', { who: 'A', until: 3.05, r: 3.4 }], [2.45, 'trail', { who: 'A', until: 3.1, width: 4 }], [2.45, 'lines', { until: 3.05, amount: 1 }], [3.05, 'bolt', { to: 'D', until: 3.5 }], [3.05, 'slam', { at: 'D', size: 2 }], [3.05, 'pillar', { at: 'D', until: 3.8, r: 3.4 }], [3.7, 'dust', { at: 'D' }]], stop: [[.43, .14], [3.06, .24]] },

    { id: 'uzushio', bug: 'noko', kind: 'throw', name: '渦潮まわし', kana: 'うずしおまわし', base: 'ジャイアントスイング', text: '大アゴでがっちりはさみ、渦ができるほど振り回してから、場外へ放り投げる。', end: 4.3,
      A: [...rush(.4, -.6), [.7, { lift: .5, yaw: 0, pitch: 0, y: 1 }], [1.0, { yaw: .5, pitch: -.22 }, 'in'], [2.6, { yaw: P * 8, pitch: -.3, y: 1.3 }, 'in'], [2.95, { yaw: P * 8 + .5, pitch: 0, y: 1 }, 'out'], [3.5, { yaw: P * 8, lift: .5 }]],
      D: [[.4, { hold: 1, gy: .7, gz: 1.2 }], [.8, { gy: .3, gz: 1.2, air: 1 }], [1.6, { gz: 1.8 }], [2.6, { hold: 0 }], [2.85, { y: 5.4, z: 10, x: .5 }, 'out'], down(3.12, 15), [3.5, { z: 16.4, x: 0, y: 1.25 }, 'out']],
      cam: [[0, {}], [.7, { dist: 17, el: .3 }], [1.2, { el: .62, dist: 23, lz: 0, ly: 1.6 }], [2.4, { el: .34, az: -1.9, dist: 21, lz: 0 }], [2.65, { el: .2, lz: 2 }], [3.1, { lz: 7, dist: 27, az: -1.9, el: .16 }], [3.8, { lz: 6 }]],
      fx: [[.4, 'hit', { at: 'D', size: .7 }], [1.0, 'whirl', { at: [0, 0, -.6], until: 2.75, r: 7.5, h: 4.5 }], [1.1, 'trail', { who: 'D', until: 2.95, width: 1.8 }], [1.9, 'lines', { until: 2.6, amount: .5 }], [2.6, 'hit', { at: 'D', size: 1 }], [3.12, 'slam', { at: 'D', size: 1.2 }]], stop: [[.4, .1], [2.61, .08], [3.13, .12]] },

    { id: 'marunoko', bug: 'noko', kind: 'super', name: '丸鋸嵐', kana: 'まるのこあらし', base: '高速回転の連続攻撃', text: '体を丸めて巨大な丸鋸になり、火花を散らして何度も突き抜け、最後は空から両断する。', end: 4.9,
      A: [[0, { curl: 0, y: 1 }], [.3, { y: 5, curl: 1, pitch: P * 2, z: -6.5, lift: .34 }, 'out'], [.45, { y: 3.4, pitch: P * 4 }, 'lin'], [.85, { z: 13, x: 0, pitch: P * 11 }, 'in'], [1.05, { z: 13, x: 5, pitch: P * 14, yaw: P }, 'lin'], [1.1, { x: 0 }, 'lin'], [1.45, { z: -9, pitch: P * 21, y: 3.4 }, 'in'], [1.6, { z: -9, yaw: P * 2, pitch: P * 24 }, 'lin'], [1.95, { z: 2.8, y: 2.6, pitch: P * 31 }, 'in'], [2.45, { y: 24, z: 3.4, pitch: P * 40 }, 'out'], [2.8, { y: 26, pitch: P * 46 }, 'lin'], [3.15, { y: 3.6, z: 3.4, pitch: P * 56 }, 'in'], [3.3, { y: 3.6, z: 3.4, pitch: P * 58, curl: 1 }, 'lin'], [3.75, { y: 6, z: -3, pitch: P * 60, curl: .3 }, 'out'], [4.05, { y: 1, z: -5, curl: 0 }, 'in'], [4.4, { lift: .5 }]],
      D: [[.62, { y: 1, x: 0, yaw: P, air: 0, roll: 0 }], [.95, { y: 4, yaw: P * 2.4, air: 1, z: 4 }, 'out'], [1.24, { y: 3.4, yaw: P * 3 }, 'in'], [1.55, { y: 6, yaw: P * 4.4, z: 3 }, 'out'], [1.93, { y: 4, yaw: P * 5, z: 3.4 }, 'in'], [2.45, { y: 18, roll: P * 2 }, 'out3'], [2.95, { y: 16, roll: P * 2.5 }, 'in'], [3.15, { y: 1.3, roll: P * 3, pitch: 0, z: 3.4 }, 'in'], [3.45, { y: 3.4, z: 5 }, 'out'], [3.75, { y: 1.25, z: 6.4, air: .55 }, 'in']],
      cam: [[0, { dist: 20 }], [.4, { az: -2.2, dist: 21, el: .12 }], [.7, { az: -1.7, lz: 3, roll: .08 }], [1.2, { az: -1.0, lz: 3, dist: 22, roll: -.08 }], [1.85, { az: -1.5, dist: 20, lz: 2, ly: 3, fd: 0, roll: 0 }], [2.4, { fd: 1, ly: 3, lz: 0, dist: 28, el: -.2 }], [2.95, { fd: 1, ly: 4, dist: 31, el: .05, az: -1.9 }], [3.16, { fd: 0, ly: 4.6, lz: 3, dist: 27, el: .12 }], [4.4, { ly: 2.5, lz: 0, dist: 22, az: -1.2 }]],
      fx: [[.25, 'saw', { until: 3.5 }], [.45, 'grind', { until: 1.95 }], [.62, 'slash', { at: 'D', turn: .2 }], [.62, 'hit', { at: 'D', size: .9 }], [1.25, 'slash', { at: 'D', turn: -.4 }], [1.25, 'hit', { at: 'D', size: 1 }], [1.93, 'hit', { at: 'D', size: 1.2 }], [1.95, 'trail', { who: 'A', until: 2.5, width: 3 }], [2.8, 'lines', { until: 3.15, amount: .9 }], [2.8, 'trail', { who: 'A', until: 3.2, width: 3.6 }], [3.15, 'slash', { at: [0, 7, 3.4], turn: P / 2, size: 2.6 }], [3.15, 'slam', { at: 'D', size: 1.8 }], [3.75, 'dust', { at: 'D' }]], stop: [[.63, .09], [1.26, .09], [1.94, .1], [3.16, .22]] },

    { id: 'kinkui', tone: ['#fff3b0', '#ffa800'], bug: 'ougon', kind: 'throw', name: '金杭打ち', kana: 'きんくいうち', base: 'パイルドライバー', text: 'はさんだ相手を空中で逆さにし、金の杭のように頭から切り株へ打ち込む。', end: 4,
      A: [...rush(), [.7, { lift: .5, y: 1, pitch: 0 }, 'out'], [.85, { y: .8, pitch: 0 }], [1.35, { y: 13, z: 1, pitch: P / 2, roll: 0, wings: .6 }, 'out'], [1.65, { y: 14, roll: 0, zd: 1 }], [2.0, { yd: 2.7, roll: P * 2, wings: 0, zd: 1 }, 'in3'], [2.25, { yd: 2.7, pitch: P / 2, zd: 1 }], [2.6, { y: 8.5, z: -3, pitch: 0, lift: .3 }, 'out'], [2.9, { y: 1, z: -4.6 }, 'in'], [3.3, { lift: .5 }]],
      D: [[.4, { hold: 1, gy: .1, gz: .8, gyaw: P }], [.8, { air: 1, gyaw: P }], [1.4, { gyaw: 0, gz: 1.4 }], [2.25, { hold: 0, air: 1 }], [2.9, { y: 2.7, pitch: P / 2, yaw: 0, roll: 0 }], [3.3, { y: 1.1, z: 5.4, pitch: 0, yaw: P, roll: P, air: .5 }, 'in']],
      cam: [[0, {}], [.7, { dist: 17, ly: 2.6, el: .16, fa: 0 }], [1.35, { fa: .5, fd: .5, ly: .6, el: -.16, dist: 25 }], [1.85, { fa: .5, fd: .5, dist: 23, el: 0 }], [2.02, { fa: 0, fd: 0, ly: 4.6, lz: 1, dist: 23, el: .08 }], [2.8, { ly: 3.4, dist: 21, az: -1.9 }], [3.6, { az: -1.3, dist: 22, lz: 0 }]],
      fx: [[.4, 'hit', { at: 'D', size: .7 }], [1.65, 'trail', { who: 'D', until: 2.05, width: 3 }], [1.65, 'lines', { until: 2, amount: .8 }], [2.0, 'slam', { at: [0, 0, 'D'], size: 1.5 }], [2.0, 'pillar', { at: 'D', until: 2.5, r: 2 }], [3.3, 'dust', { at: 'D' }]], stop: [[.4, .1], [2.01, .2]] },

    { id: 'ryusei', tone: ['#fff3b0', '#ffa800'], bug: 'ougon', kind: 'super', name: '黄金流星', kana: 'おうごんりゅうせい', base: 'フライングアタック', text: '夜空へ舞い上がって金色に燃え、流れ星になって一直線に突き刺さる。金の雨が降る。', end: 4.9,
      A: [[0, { wings: 0, pitch: 0 }], [.25, { wings: 1, y: 2, pitch: -.5 }], [1.0, { y: 30, z: -24, pitch: -.9 }, 'io'], [1.4, { y: 31, z: -25, pitch: .84, lift: .3 }], [1.6, { y: 31.5, z: -25.5 }], [2.1, { y: 2, z: 1.2, wings: .3, pitch: .84 }, 'in'], [2.5, { y: 1, z: 4.2, pitch: 0, wings: .8 }, 'out3'], [3.0, { wings: 0 }], [3.6, { lift: .5 }]],
      D: [[2.05, { y: 1, z: 3.6, air: 0, pitch: 0 }], [2.75, { y: 15, z: 8, pitch: -P * 3, air: 1 }, 'out'], [3.35, { y: 1.25, z: 11.5, pitch: -P * 5, yaw: P, air: .55 }, 'in']],
      cam: [[0, { dist: 19 }], [.3, { dist: 20, fa: .6, ly: 1.6 }], [1.0, { fa: 1, ly: 0, dist: 15, el: -.25, az: -1.0 }], [1.55, { fa: 1, dist: 11, az: -.5, el: .0, ly: .5 }], [1.95, { fa: 1, ly: -2, lz: 4, dist: 27, az: -1.4, el: .12 }], [2.12, { fa: 0, ly: 5, lz: 3, dist: 28, el: .16, az: -1.57 }], [2.8, { ly: 5.4, lz: 5, dist: 29, el: .1 }], [3.4, { ly: 3, lz: 6, dist: 25 }], [4.2, { lz: 6.5, ly: 2.6, dist: 21, az: -1.2 }]],
      fx: [[.2, 'dust', { at: 'A' }], [.3, 'night', { until: 4.3 }], [1.0, 'aura', { who: 'A', until: 2.1, r: 3.2 }], [1.42, 'hit', { at: 'A', size: 1.4 }], [1.6, 'trail', { who: 'A', until: 2.2, width: 5.5, long: 1 }], [1.6, 'lines', { until: 2.1, amount: 1 }], [2.1, 'slam', { at: [0, 0, 3.6], size: 2.3 }], [2.1, 'pillar', { at: [0, 0, 3.6], until: 2.8, r: 4 }], [2.2, 'rain', { at: [0, 16, 5], until: 4.9 }], [3.35, 'dust', { at: 'D' }]], stop: [[2.11, .26]] },

    { id: 'kusanagi', bug: 'golofa', kind: 'throw', name: '草薙ぎ払い', kana: 'くさなぎばらい', base: '足払いと、たたきつけ', text: '長い前脚で相手の脚をまとめて刈り、浮いた体を角のひと振りで地面へ打ち落とす。', end: 3.7,
      A: [[0, { walk: 1, yaw: 0 }], [.35, { z: -1.6, walk: 0, lift: .2, y: .8, yaw: -.7 }, 'in'], [.75, { yaw: P * 2 + .2, lift: .3 }, 'io'], [1.0, { yaw: P * 2, y: 1 }], [1.35, { y: 8.5, z: -1.2, pitch: -1.2, lift: .5 }, 'out'], [1.55, { y: 8.6, pitch: -1.3 }], [1.78, { y: 4.2, z: .2, pitch: .8, lift: .3 }, 'in'], [2.1, { y: 1, z: -.8, pitch: .1 }, 'out'], [2.7, { pitch: 0, z: -2, lift: .5 }]],
      D: [[.55, { y: 1, roll: 0, yaw: P, air: 0 }], [1.05, { y: 6.6, roll: P * 1.6, yaw: P * 1.5, air: 1 }, 'out'], [1.62, { y: 6, roll: P * 2.6, z: 3.8 }, 'in'], [1.74, { y: 5, roll: P * 2.8 }, 'in'], [1.86, { y: 1.2, roll: P * 3, z: 4.4 }, 'in'], [2.1, { y: 3.4, z: 6 }, 'out'], [2.36, { y: 1.25, z: 7.2, air: .55 }, 'in']],
      cam: [[0, {}], [.4, { el: .4, dist: 18, ly: 1.4, lz: .6 }], [.8, { el: .3, az: -1.2, dist: 18 }], [1.4, { el: .02, ly: 5, dist: 20, az: -1.6 }], [1.86, { ly: 2.8, lz: 2, dist: 20, el: .12, roll: -.08 }], [2.8, { roll: 0, lz: 2, dist: 22, az: -1.2 }]],
      fx: [[.42, 'sweep', { at: [0, .5, -1.6], until: .85, r: 7.5 }], [.55, 'hit', { at: [0, .6, 3], size: .8 }], [.55, 'leaves', { at: [0, .4, 2] }], [1.72, 'slash', { at: 'D', turn: 1.2, size: 1.6 }], [1.74, 'hit', { at: 'D', size: 1.1 }], [1.86, 'slam', { at: 'D', size: 1.4 }], [1.86, 'leaves', { at: 'D' }], [2.36, 'dust', { at: 'D' }]], stop: [[.56, .09], [1.75, .12], [1.87, .1]] },

    { id: 'senju', bug: 'golofa', kind: 'super', name: '千手角', kana: 'せんじゅづの', base: 'ラッシュ攻撃', text: '分身が扇のように広がり、数えきれない角の突きを浴びせる。とどめは地面を割る巨大な角。', end: 4.9,
      A: [[0, { walk: 1 }], [.3, { z: -2.6, walk: 0, lift: .5, pitch: -.12 }, 'out'], [.42, { z: -2.6 }], [1.75, { z: -1.4, pitch: -.12 }, 'lin'], [2.0, { z: -2.4, lift: .3, pitch: .35, y: .8 }], [2.25, { z: -1.4, lift: .5, pitch: -.6, y: 1.8 }, 'back'], [2.9, { pitch: 0, y: 1, z: -2.4 }], [3.8, { lift: .5 }]],
      D: [[.45, { y: 1, z: 3.6, pitch: 0, air: 0 }], [.6, { air: 1, y: 1.8, pitch: -.3 }], [1.75, { y: 3.2, z: 4.6, pitch: -.6 }, 'lin'], [2.15, { y: 1.6, z: 4.2, pitch: -.2 }, 'in'], [2.85, { y: 21, z: 5, pitch: -P * 3 }, 'out3'], [3.1, { y: 21.5 }], [3.65, { y: 1.25, z: 7, pitch: -P * 5, air: .55 }, 'in3']],
      cam: [[0, { dist: 19 }], [.4, { dist: 16, az: -1.2, lz: 1, ly: 2.8 }], [1.0, { az: -2.3, dist: 17 }], [1.7, { az: -1.6, dist: 14, lz: 2 }], [2.05, { dist: 21, el: .06, ly: 4 }], [2.6, { dist: 36, ly: 4, fd: .4, el: .02 }], [3.3, { dist: 34, fd: .5 }], [3.7, { dist: 24, fd: 0, ly: 3.4, lz: 3, el: .16 }], [4.5, { az: -1.2, lz: 2, ly: 2.6 }]],
      fx: [[.2, 'ghost', { shape: 'fan', until: 2.0 }], [.45, 'flurry', { until: 1.75 }], [.5, 'lines', { until: 1.75, amount: .55 }], [2.18, 'spire', { at: [0, 0, 4.4], until: 3.1, h: 17 }], [2.18, 'slam', { at: [0, 0, 4.4], size: 1.9 }], [2.2, 'hit', { at: 'D', size: 1.6 }], [2.2, 'trail', { who: 'D', until: 2.9, width: 1.6 }], [2.2, 'leaves', { at: [0, 1, 4.4] }], [3.65, 'slam', { at: 'D', size: 1.2 }]], stop: [[2.21, .24], [3.66, .1]] },

    { id: 'dandangai', bug: 'hercules', kind: 'throw', name: '大断崖', kana: 'だいだんがい', base: 'ブレーンバスター', text: '2本の角ではさんで立ち上がり、崖のてっぺんのように高く掲げて見せつけ、頭から真下へ落とす。', end: 4.7,
      A: [...rush(), [.95, { lift: .5, y: 1 }, 'io'], [1.2, { pitch: -.12 }], [2.2, { pitch: -.12, y: 1.1 }], [2.4, { y: .7 }], [2.65, { y: 4, pitch: -.3 }, 'out'], [2.95, { y: 1.9, pitch: -1.0, z: -3.2 }, 'in'], [3.4, { y: 1.9, pitch: -1.0, z: -3.2, lift: .5 }], [3.9, { pitch: 0, y: 1, z: -4, lift: .9 }]],
      D: [[.4, { hold: 1, gy: .5, gz: 1.6 }], [.9, { air: 1, gy: 0, gz: 2.6 }], [2.65, { hold: 0 }], [2.95, { x: 0, y: 3, z: .6, pitch: P / 2, yaw: 0, roll: 0 }, 'in'], [3.5, { y: 3, pitch: P / 2, z: .6 }], [3.9, { y: 1.15, z: 4, pitch: 0, yaw: P, roll: P, air: .5 }, 'in']],
      cam: [[0, {}], [.9, { az: -1.9, el: -.02, dist: 19, ly: 5 }], [2.3, { az: -1.1, el: -.06, dist: 21, ly: 6 }], [2.65, { ly: 7, dist: 23 }], [2.95, { ly: 3.4, lz: 0, dist: 20, el: .1 }], [4.0, { az: -1.4, dist: 22, ly: 2.6 }]],
      fx: [[.4, 'hit', { at: 'D', size: .8 }], [1.0, 'aura', { who: 'A', until: 2.6, r: 3 }], [1.1, 'spot', { at: [0, 0, -1], until: 2.7 }], [2.65, 'trail', { who: 'D', until: 3, width: 2.6 }], [2.95, 'slam', { at: [0, 0, 'D'], size: 1.6 }], [3.9, 'dust', { at: 'D' }]], stop: [[.4, .1], [2.96, .22]] },

    { id: 'hoshikudaki', bug: 'hercules', kind: 'super', name: '星砕き', kana: 'ほしくだき', base: '宇宙からの大落下', text: '相手をはさんだまま宇宙まで飛び、星を1つ突き破ってから、火の玉になって切り株へ落ちる。', end: 6.3,
      A: [...rush(.35), [.6, { lift: .3, y: 1, pitch: 0, wings: 0 }], [.8, { wings: 1, pitch: -P / 2, y: 2.4 }], [2.25, { y: 92, z: 0, roll: P * 2, pitch: -P / 2 }, 'in'], [2.45, { y: 112, roll: P * 2 }, 'lin'], [3.0, { y: 122, pitch: -P / 2 }, 'out'], [3.35, { y: 122, pitch: P / 2, roll: P * 2 }], [4.3, { yd: 1.5, zd: 1, roll: P * 6, wings: .2 }, 'in'], [4.6, { y: 7, z: -1, roll: P * 6 }], [5.0, { y: 8, z: -5, pitch: 0, wings: 1 }, 'out'], [5.4, { y: 1, z: -6, wings: 0 }, 'in'], [5.8, { lift: .5 }]],
      D: [[.35, { hold: 1, gy: .4, gz: 1.4 }], [.8, { air: 1 }], [1.2, { gpitch: -P / 2, gy: 0, gz: 1.7 }], [4.3, { hold: 0 }], [4.65, { y: 4.6, z: 5 }, 'out'], down(5.0, 7)],
      cam: [[0, { dist: 19 }], [.7, { dist: 18, fa: 0, ly: 3, el: .1 }], [1.1, { fa: 1, ly: 0, dist: 20, el: -.5, az: -1.3 }], [2.0, { dist: 26, el: -.2, az: -2.0 }], [2.45, { dist: 30, el: .05, az: -2.2 }], [3.2, { dist: 17, el: .2, az: -.9 }], [3.9, { dist: 24, el: .5, az: -1.2 }], [4.2, { dist: 30, el: .16, az: -1.5 }], [4.32, { fa: 0, ly: 7, lz: 0, dist: 33, el: .14, az: -1.57 }], [5.2, { ly: 3, dist: 25 }], [6, { az: -1.2, dist: 23 }]],
      fx: [[.35, 'hit', { at: 'D', size: .8 }], [.8, 'slam', { at: [0, 0, -1], size: .8 }], [.8, 'trail', { who: 'A', until: 2.5, width: 2.6 }], [1.0, 'space', { until: 4.1 }], [1.1, 'lines', { until: 2.2, amount: .7 }], [1.2, 'star', { y: 103, until: 2.33 }], [2.33, 'shatter', { at: [0, 103, 0], size: 2.6 }], [2.33, 'hit', { at: [0, 103, 0], size: 3 }], [3.3, 'aura', { who: 'A', until: 4.3, r: 4.4, fire: true }], [3.4, 'trail', { who: 'A', until: 4.4, width: 7, long: 1, fire: true }], [3.5, 'lines', { until: 4.3, amount: 1 }], [4.3, 'slam', { at: 'D', size: 2.6 }], [4.3, 'pillar', { at: 'D', until: 5.1, r: 4.6, fire: true }], [4.5, 'rain', { at: [0, 16, 0], until: 6.3 }], [5.0, 'dust', { at: 'D' }]], stop: [[2.34, .2], [4.31, .3]] },

    { id: 'nijibashi', bug: 'niji', kind: 'throw', name: '虹橋', kana: 'にじばし', base: 'ジャーマンスープレックス', text: '光の尾を引いて背後へ回り込み、腰をはさんで反り投げる。通った跡に虹の橋がかかる。', end: 4.1,
      A: [[0, { walk: 1, x: 0 }], [.25, { x: 5.6, z: -2, yaw: .8 }, 'in'], [.55, { x: 6, z: 5.4, yaw: -.6 }, 'lin'], [.8, { x: 0, z: 7.6, yaw: -P, walk: 0, lift: .3 }, 'out'], [.95, { z: 7 }], [1.2, { lift: .5, pitch: 0, y: 1 }, 'out'], [1.4, { pitch: -.3, y: 1.6 }], [1.95, { pitch: -2.95, yd: 1.3, z: 8 }, 'in'], [2.9, { pitch: -2.95, yd: 1.3, z: 8 }], [3.3, { pitch: -P * 2, y: 1, z: 5 }], [3.7, { lift: .5 }]],
      D: [[.95, { hold: 1, gy: .1, gz: .8, gyaw: 0, z: 2.6 }], [1.2, { air: 1 }], [1.95, { hold: 0 }], [2.25, { y: 2.6, z: 14.6 }, 'out'], [2.5, { y: 1.25, z: 15.2, roll: P, pitch: 0, yaw: P, air: .55 }, 'in']],
      cam: [[0, { lz: 1 }], [.5, { az: -1.2, dist: 21, el: .3, lz: 3 }], [.95, { az: -1.6, dist: 18, el: .14, lz: 5 }], [1.5, { ly: 5, dist: 24, lz: 8, az: -1.5 }], [1.95, { ly: 4.6, lz: 8.4, dist: 25, el: .08 }], [2.9, { az: -1.2, dist: 27, ly: 4.6 }], [3.8, { az: -1.5, dist: 25, lz: 9, ly: 3 }]],
      fx: [[.05, 'trail', { who: 'A', until: .9, width: 2.4, rainbow: true, long: .6 }], [.95, 'hit', { at: 'D', size: .8 }], [1.25, 'bridge', { until: 4.1 }], [1.4, 'lines', { until: 1.95, amount: .6 }], [1.95, 'slam', { at: 'D', size: 1.4 }], [2.5, 'dust', { at: 'D' }]], stop: [[.95, .1], [1.96, .18]] },

    { id: 'nanairo', bug: 'niji', kind: 'super', name: '七色分身', kana: 'なないろぶんしん', base: '分身からの同時攻撃', text: '7色の分身が相手を取り囲んで次々に突き抜け、最後は空から7本の光を1点に集める。', end: 5.3,
      A: [[0, { vis: 1 }], [.3, { vis: 1, y: 1 }], [.36, { vis: 0 }, 'lin'], [3.6, { vis: 0, z: -6, y: 5 }, 'lin'], [3.66, { vis: 1 }, 'lin'], [3.95, { y: 1 }, 'in'], [4.4, { lift: .5 }]],
      D: [[.9, { z: 0, y: 1, x: 0, yaw: P, air: 0 }], [1.05, { air: 1 }], [2.2, { y: 6.4, yaw: P * 5, roll: P * 2 }, 'lin'], [2.55, { y: 7, yaw: P * 5.4 }], [3.5, { y: 6.2, yaw: P * 5.6, roll: P * 2.4 }], [3.85, { y: 1.25, z: 1, yaw: P * 5.8, roll: P * 3, air: .55 }, 'in']],
      cam: [[0, { dist: 20 }], [.4, { el: .34, dist: 27, ly: 2, az: -1.4 }], [1.0, { az: -1.0, dist: 25, el: .3 }], [2.2, { az: .3, dist: 23, el: .22, ly: 4 }], [2.6, { az: .6, el: .05, dist: 33, ly: 8 }], [3.5, { az: .9, dist: 31, ly: 7 }], [3.9, { ly: 3.4, dist: 24, el: .14 }], [4.8, { az: .75, dist: 21, ly: 2.6, lz: -1.5 }]],
      fx: [[.3, 'hit', { at: 'A', size: 1.2 }], [.3, 'ghost', { shape: 'ring', until: 3.6 }], [.3, 'night', { until: 4.6 }], ...[0, 1, 2, 3, 4, 5, 6].map(i => [1.0 + i * .18, 'hit', { at: 'D', size: .9, hue: i / 7 }]), [2.6, 'beams', { until: 3.5 }], [2.75, 'pillar', { at: [0, 0, 0], until: 3.6, r: 4, rainbow: true }], [2.75, 'slam', { at: [0, 0, 0], size: 1.7 }], [2.75, 'lines', { until: 3.4, amount: .8 }], [3.5, 'hit', { at: 'D', size: 2 }], [3.85, 'dust', { at: 'D' }]], stop: [[3.51, .2]] },

    { id: 'mitsumata', bug: 'caucasus', kind: 'throw', name: '三つ又落とし', kana: 'みつまたおとし', base: 'パワーボム3連発', text: '3本の角に乗せて担ぎ上げ、前へたたきつける。離さずに持ち上げて2度、さらに高く跳んで3度。', end: 4.5,
      A: [...rush(), [.8, { pitch: -1.15, y: 2.2, lift: .34, z: -1.4 }, 'out'], [1.08, { pitch: 1.0, yd: 1.3, zd: 3 }, 'in'], [1.2, { pitch: 1.0, yd: 1.3, zd: 3 }], [1.55, { pitch: -1.15, y: 4, z: -1.4 }, 'out'], [1.83, { pitch: 1.0, yd: 1.3, zd: 3.6 }, 'in'], [1.95, { pitch: 1.0, yd: 1.3, zd: 3.6 }], [2.4, { pitch: -1.3, y: 11, z: -1 }, 'out'], [2.6, { pitch: -1.2, y: 11.4 }], [2.9, { pitch: 1.1, yd: 1.3, zd: 4.4 }, 'in3'], [3.1, { pitch: 1.1, yd: 1.3, zd: 4.4 }], [3.5, { pitch: 0, y: 1, z: -2.6 }], [3.9, { lift: .5 }]],
      D: [[.4, { hold: 1, gy: .5, gz: 1 }], [.8, { gpitch: -P / 2, gy: 0, gz: 1.4, air: 1 }], [2.9, { hold: 0 }], [3.15, { y: 3.2, z: 7 }, 'out'], down(3.4, 8.4)],
      cam: [[0, {}], [.8, { dist: 22, ly: 4.8 }], [1.08, { ly: 3.4, lz: 1, el: .1, az: -1.8 }], [1.5, { ly: 5.6 }], [1.83, { ly: 3.4, lz: 2, az: -1.35, roll: .06 }], [2.4, { fa: .5, fd: .5, ly: 0, dist: 25, el: -.05, roll: 0 }], [2.78, { fa: .5, fd: .5 }], [2.92, { fa: 0, fd: 0, ly: 3.4, lz: 3, dist: 22, el: .12, az: -1.8 }], [3.9, { az: -1.3, dist: 23, lz: 1.4 }]],
      fx: [[.4, 'hit', { at: 'D', size: .8 }], [1.08, 'slam', { at: 'D', size: .9 }], [1.83, 'slam', { at: 'D', size: 1.3 }], [1.95, 'trail', { who: 'D', until: 2.95, width: 2 }], [2.6, 'lines', { until: 2.9, amount: .8 }], [2.9, 'slam', { at: 'D', size: 2 }], [3.4, 'dust', { at: 'D' }]], stop: [[.4, .08], [1.09, .08], [1.84, .1], [2.91, .22]] },

    { id: 'kazan', bug: 'caucasus', kind: 'super', name: '三連火山', kana: 'さんれんかざん', base: '地面からの大技', text: '3本の角を切り株に突き立てると、3つの火山が順に噴き上がる。最後は噴火に乗って自分も飛び、突き上げる。', end: 5.4,
      A: [[0, { y: 1, pitch: 0 }], [.3, { y: 4.4, pitch: -.6, z: -4.6, lift: .3 }, 'out'], [.55, { y: 2.1, pitch: .85, z: -4 }, 'in'], [1.7, { y: 2.1, pitch: .85, z: -4 }], [1.95, { y: 1, pitch: 0, z: -3 }], [2.05, { y: .8, wings: 0 }], [2.5, { y: 16, z: 2.4, pitch: -1.35, lift: .5, wings: 1 }, 'in'], [2.9, { y: 19, z: 1, pitch: -1.9, wings: 1 }, 'out'], [3.6, { y: 1, z: -4, pitch: -P * 2, wings: 0, lift: .3 }, 'in'], [4.2, { lift: .5 }]],
      D: [[.98, { x: 0, y: 1, pitch: 0, roll: 0, air: 0, yaw: P }], [1.2, { y: 7, x: -1.5, roll: -1.6, air: 1 }, 'out'], [1.42, { y: 5, x: -1.6, roll: -2.4 }, 'in'], [1.68, { y: 11, x: 1.4, roll: 1.2 }, 'out'], [1.92, { y: 9, x: 1, roll: 2.4 }, 'in'], [2.3, { y: 18, x: 0, roll: P * 2 }, 'out'], [2.5, { y: 18.4, roll: P * 2.1, z: 3.6 }], [3.0, { y: 27, z: 6, pitch: -P * 3 }, 'out3'], [3.75, { y: 1.25, x: 0, z: 8.5, pitch: -P * 4, roll: P * 3, air: .55 }, 'in']],
      cam: [[0, { dist: 20 }], [.5, { dist: 17, az: -1.2, lz: -2, ly: 2 }], [.9, { dist: 25, az: -1.5, lz: 2, ly: 4.4, el: .14 }], [1.9, { dist: 29, ly: 7, az: -1.7 }], [2.45, { dist: 27, ly: 1, fd: .8, el: -.12 }], [2.9, { dist: 31, fd: .7, el: -.1 }], [3.75, { dist: 27, fd: 0, ly: 4, lz: 3, el: .14 }], [4.8, { dist: 23, ly: 2.6, lz: 1, az: -1.2 }]],
      fx: [[.55, 'slam', { at: [0, 0, -.6], size: .9 }], [.55, 'fissure', { from: [0, 0, -.6], until: 5.4 }], [.7, 'night', { until: 4.4 }], [.98, 'volcano', { at: [-2.4, 0, 3], until: 2.6, h: 9 }], [1.0, 'hit', { at: 'D', size: 1 }], [1.42, 'volcano', { at: [2.4, 0, 3.4], until: 3.0, h: 13 }], [1.44, 'hit', { at: 'D', size: 1 }], [1.92, 'volcano', { at: [0, 0, 4], until: 3.5, h: 22 }], [1.94, 'hit', { at: 'D', size: 1.1 }], [2.1, 'trail', { who: 'A', until: 2.9, width: 3, fire: true }], [2.5, 'hit', { at: 'D', size: 2.4 }], [2.5, 'lines', { until: 3, amount: .9 }], [2.6, 'rain', { at: [0, 20, 3], until: 5.4, fire: true }], [3.75, 'slam', { at: 'D', size: 1.4 }]], stop: [[.56, .08], [2.51, .26], [3.76, .1]] },

    { id: 'wakatake', tone: ['#f2ffc8', '#7fd43a'], bug: 'giraffa', kind: 'throw', name: '若竹しなり', kana: 'わかたけしなり', base: 'ボディスラム', text: '長い大アゴではさんで背中の後ろまで反り返り、若竹がはね戻るように、一気に前へたたきつける。', end: 3.5,
      A: [...rush(), [.7, { lift: .5, y: 1, pitch: 0 }, 'out'], [1.15, { pitch: -2.0, y: 3.5, z: -2 }, 'out'], [1.28, { pitch: -1.9 }], [1.4, { pitch: -2.08 }], [1.55, { pitch: -2.16, y: 3.5, z: -2 }], [1.85, { pitch: 1.0, yd: 1.3, zd: 5 }, 'in3'], [2.1, { pitch: 1.0, yd: 1.3, zd: 5 }], [2.6, { pitch: 0, y: 1, z: -1 }], [3.0, { lift: .5 }]],
      D: [[.4, { hold: 1, gy: .5, gz: 1 }], [.8, { gy: .1, gz: 1.2, air: 1 }], [1.85, { hold: 0 }], [2.12, { y: 3.6, z: 8 }, 'out'], down(2.42, 9.6)],
      cam: [[0, {}], [.7, { dist: 17 }], [1.2, { az: -1.75, dist: 23, ly: 4.8, lz: -2.4 }], [1.55, { dist: 21, ly: 5.2 }], [1.85, { lz: 2.4, ly: 3.6, dist: 23, el: .1, az: -1.42, roll: .07 }], [2.7, { roll: 0, lz: 3.4, dist: 22, ly: 2.6, el: .16 }], [3.4, { az: -1.2 }]],
      fx: [[.4, 'hit', { at: 'D', size: .8 }], [1.1, 'leaves', { at: [0, .6, -4] }], [1.5, 'trail', { who: 'D', until: 1.95, width: 3.4 }], [1.55, 'lines', { until: 1.85, amount: .8 }], [1.85, 'slam', { at: 'D', size: 1.6 }], [1.85, 'leaves', { at: 'D' }], [2.42, 'dust', { at: 'D' }]], stop: [[.4, .1], [1.86, .2]] },

    { id: 'tsukitachi', bug: 'giraffa', kind: 'super', name: '月断ち大鋏', kana: 'つきたちおおばさみ', base: '巨大化と、はさみ切り', text: '夜空へはね上げた相手へ、大アゴが光の大鋏になって伸びる。閉じれば、後ろの月までまっ二つ。', end: 4.9,
      A: [...rush(.35), [.5, { lift: .5, y: 1.2, pitch: -.12 }, 'out'], [.8, { lift: .2, y: 1, pitch: 0 }], [1.15, { y: 4, pitch: -1.3, z: -2.6, lift: .1 }], [2.33, { y: 4.1, pitch: -1.36, z: -2.6, lift: .1 }], [2.45, { lift: .5, y: 4.6 }, 'in'], [3.0, { y: 4.4, pitch: -1.3 }], [3.45, { y: 1, pitch: 0, z: -4 }, 'in'], [4.0, { lift: .16 }], [4.4, { lift: .5 }]],
      D: [[.42, { y: 1, pitch: 0, air: 0 }], [1.25, { y: 19, z: 3.6, pitch: -P * 2, air: 1 }, 'out3'], [2.45, { y: 19.6, pitch: -P * 2.3 }, 'lin'], [2.62, { y: 20.6 }, 'out'], [3.35, { y: 1.25, z: 6, pitch: -P * 5, yaw: P, air: .55 }, 'in']],
      cam: [[0, { dist: 19 }], [.42, { dist: 16, ly: 2.6 }], [1.05, { fd: .5, ly: 3.4, lz: 0, dist: 35, az: -2.1, el: -.06 }], [1.6, { az: -2.86, el: -.17, dist: 47, ly: 6 }], [2.4, { az: -3.0, dist: 43 }], [2.52, { dist: 50 }], [2.9, { dist: 50, fd: .5 }], [3.35, { fd: 0, ly: 4, lz: 2.4, dist: 27, el: .13, az: -2.3 }], [4.7, { az: -1.5, dist: 22, ly: 2.6, lz: 1 }]],
      fx: [[.42, 'hit', { at: 'D', size: 1.2 }], [.42, 'trail', { who: 'D', until: 1.25, width: 1.5 }], [.7, 'night', { until: 4.3 }], [.9, 'halfmoon', { until: 4.2, snap: 2.45 }], [1.15, 'aura', { who: 'A', until: 2.5, r: 3 }], [1.2, 'shears', { until: 3.05, snap: 2.45 }], [2.0, 'lines', { until: 2.45, amount: .7 }], [2.45, 'slash', { at: 'D', turn: -.3, size: 3.4 }], [2.45, 'hit', { at: 'D', size: 2.8 }], [3.35, 'slam', { at: 'D', size: 1.8 }], [3.4, 'dust', { at: 'D' }]], stop: [[.43, .12], [2.46, .3], [3.36, .1]] },

    { id: 'otedama', bug: 'elephas', kind: 'throw', name: '角お手玉', kana: 'つのおてだま', base: '空中コンボ', text: '長い角で、相手をぽんぽんと続けてはね上げる。だんだん高くなり、最後は空中の頭突きで落とす。', end: 4.2,
      A: [...rush(.4, -1.2), [.52, { lift: .5, y: 1.2, pitch: -.12 }, 'out'], [.85, { lift: .08, y: 1, pitch: .06 }], [1.0, { lift: .16 }], [1.12, { lift: .5, y: 1.7, pitch: -.22 }, 'out'], [1.5, { lift: .06, y: 1, pitch: .08 }], [1.78, { lift: .16 }], [1.92, { lift: .5, y: 2.6, pitch: -.36 }, 'out'], [2.25, { lift: .1, y: 1, pitch: .1 }], [2.36, { y: .92 }], [2.8, { y: 11.4, z: -.6, pitch: -.5, lift: .08, air: .8, wings: 1 }, 'out'], [2.92, { pitch: .7, lift: .4, y: 11.8 }, 'in'], [3.12, { pitch: .8 }], [3.62, { y: 1, z: -1.2, pitch: 0, air: 0, wings: 0 }, 'in'], [4.0, { lift: .5 }]],
      D: [[.42, {}], [.72, { y: 6, pitch: -P, air: 1 }, 'out'], [1.02, { y: 3.1, pitch: -P * 2 }, 'in'], [1.42, { y: 9.6, pitch: -P * 3 }, 'out'], [1.8, { y: 3.3, pitch: -P * 4 }, 'in'], [2.38, { y: 15.4, pitch: -P * 6 }, 'out'], [2.88, { y: 12.4, z: 4, pitch: -P * 7 }, 'in'], down(3.2, 8.6)],
      cam: [[0, {}], [.7, { dist: 19, ly: 3.4 }], [1.4, { dist: 25, ly: 5.4, az: -1.76 }], [1.8, { dist: 24, ly: 4.4 }], [2.4, { dist: 31, ly: 8.6, el: .02, az: -1.9 }], [2.9, { dist: 23, ly: 10.6, lz: 1.5 }], [3.2, { dist: 28, ly: 5.4, lz: 3.4, el: .14, az: -1.6 }], [4.1, { az: -1.3, ly: 2.6, dist: 22 }]],
      fx: [[.42, 'hit', { at: 'D', size: .7 }], [.42, 'trail', { who: 'D', until: 3.2, width: 1.2 }], [1.02, 'hit', { at: 'D', size: 1 }], [1.8, 'hit', { at: 'D', size: 1.4 }], [1.82, 'dust', { at: 'A' }], [2.38, 'dust', { at: 'A', size: 1 }], [2.6, 'lines', { until: 3.2, amount: .8 }], [2.88, 'hit', { at: 'D', size: 2 }], [3.2, 'slam', { at: 'D', size: 1.4 }], [3.24, 'dust', { at: 'D' }], [3.62, 'dust', { at: 'A' }]], stop: [[.43, .06], [1.03, .08], [1.81, .1], [2.89, .22], [3.21, .12]] },

    { id: 'taizan', tone: ['#fff3cc', '#f2a22c'], bug: 'elephas', kind: 'super', name: '泰山落とし', kana: 'たいざんおとし', base: '巨大化と、ボディプレス', text: '山のように大きくなって空へ跳び、全身で押しつぶす。ぺちゃんこの相手は、紙のように舞う。', end: 5.9,
      A: [...rush(.35, -1.2), [.5, { lift: .5, y: 1.1, pitch: -.1 }, 'out'], [.8, { z: -3, lift: .1, y: 1, pitch: 0 }], [1.0, { size: 1.8, y: 1.8, z: -3.8 }, 'back'], [1.18, { lift: .2 }], [1.36, { size: 2.6, y: 2.6, z: -4.8 }, 'back'], [1.5, {}], [1.72, { size: 3.4, y: 3.4, z: -5.5, lift: .5 }, 'back'], [2.1, { lift: .12, pitch: .03, flat: .86 }], [2.62, { y: 48, z: 7.4, flat: 1, pitch: -.3, air: 1 }, 'out'], [2.86, { pitch: .05 }], [3.2, { y: 2.3, z: 8.2, pitch: 0, lift: .3 }, 'in'], [3.28, { flat: .66 }, 'out'], [3.62, { flat: 1 }, 'back'], [3.9, { lift: .5 }], [4.35, { y: 15, z: 1.5, size: 2 }, 'out'], [4.8, { y: 1, z: -2.6, size: 1, air: 0, lift: .1 }, 'in'], [5.3, { lift: .5 }]],
      D: [[.38, {}], [.62, { z: 8.6, pitch: -.24 }, 'out'], [1.0, { z: 8, pitch: 0 }], [1.6, { lift: .2 }], [1.8, { pitch: -.2 }], [2.5, { pitch: -.34, x: .1 }], [2.56, { x: -.1 }], [2.62, { x: .1 }], [2.68, { x: -.1 }], [2.74, { x: .1 }], [2.8, { x: -.1 }], [2.86, { x: .1 }], [2.92, { x: 0 }], [3.16, { pitch: 0 }], [3.22, { flat: .07, lift: 0 }, 'in'], [4.35, {}], [4.66, { y: 6.6, pitch: .3, roll: -.85, x: .8 }, 'out'], [4.9, { y: 5.8, pitch: -.2, roll: .3, x: -1.2 }], [5.16, { y: 4.6, pitch: .2, roll: -.8, x: .6 }], [5.3, { flat: 1.3, air: 1 }, 'back'], [5.4, { flat: 1 }], down(5.62, 7.6)],
      cam: [[0, { dist: 19 }], [.4, { dist: 16, ly: 2.6 }], [.8, { az: -1.2, dist: 24, ly: 3, lz: 1.6, el: .08 }], [1.72, { az: -.52, dist: 28, ly: 6.2, lz: -1, el: -.12, fov: 50 }], [2.12, { az: -.46, dist: 27, ly: 6.6 }], [2.34, { ly: 11, el: -.2 }], [2.62, { az: -1.1, dist: 25, ly: 2, lz: 7.6, el: .5, fov: 38 }], [3.05, { dist: 24, el: .56 }], [3.24, { az: -1.4, dist: 47, ly: 5.4, lz: 6, el: .1 }], [3.9, { az: -1.3, dist: 42, el: .16 }], [4.35, { dist: 29, ly: 4, lz: 5.4, el: .36 }], [5.2, { dist: 26, ly: 3.8, lz: 5, el: .26 }], [5.8, { dist: 23, ly: 2.8, az: -1.6, el: .18 }]],
      fx: [[.38, 'hit', { at: 'D', size: 1.2 }], [.4, 'dust', { at: 'D' }], [.86, 'grow', { at: 'A', size: 1 }], [1.22, 'grow', { at: 'A', size: 1.5 }], [1.56, 'grow', { at: 'A', size: 2.1 }], [.8, 'aura', { who: 'A', until: 2.2, r: 5 }], [2.14, 'dust', { at: 'A', size: 2.4, n: 26 }], [2.14, 'lines', { until: 2.5, amount: .5 }], [2.4, 'umbra', { at: 'D', until: 3.5, r: 13, snap: 3.18 }], [2.95, 'lines', { until: 3.2, amount: .9 }], [3.2, 'slam', { at: 'D', size: 2.6 }], [3.2, 'grow', { at: 'D', size: 3.2 }], [4.35, 'dust', { at: 'D', size: .8 }], [5.26, 'hit', { at: 'D', size: .7 }], [5.62, 'dust', { at: 'D' }]].sort((a, b) => a[0] - b[0]), stop: [[.39, .12], [3.21, .36]] },
  ];
  // 超必殺技は、本編(0秒)の前に名乗りの場面が入る: 走り込む → 踏ん張って止まる → 武器を振り上げて見得を切る
  const CUT = { len: 2, skid: -1.08, pose: -.82, z: START.A.z }, INTRO = [[-CUT.len, { z: CUT.z - 11.2, walk: 1 }], [CUT.skid, { z: CUT.z - 1.3 }, 'lin'], [CUT.skid + .02, { lift: 0, pitch: 0 }], [CUT.pose, { z: CUT.z, walk: 0, lift: .16, pitch: .07 }, 'out'], [CUT.pose + .2, { lift: .5, pitch: 0 }, 'out3'], [-.01, { lift: .53 }], [0, { lift: 0 }]];
  // 技カードを使わない時の基本の動き。どの虫も使う。A が勝った方(aiko はあいこ)
  const BASE = [
    { id: 'goo', name: '押し', crash: .42, end: 2.1,
      A: [...rush(.4, -1.4), [.62, { z: 1.2, pitch: .06 }, 'out'], [1.0, { z: 4.6, walk: 1, pitch: 0 }], [1.15, { walk: 0 }], [1.5, { lift: .5 }]],
      D: [[.4, {}], [.6, { z: 6.4, pitch: -.24 }, 'out'], [1.15, { z: 11.4, pitch: 0 }, 'out'], [1.9, { lift: .05 }]],
      cam: [[0, {}], [.45, { dist: 17.5, lz: 1 }], [1.15, { dist: 21, lz: 6, az: -1.75 }], [2.1, { az: -1.6 }]],
      fx: [[.42, 'hit', { at: 'D', size: 1.4 }], [.44, 'dust', { at: 'D' }], [.7, 'dust', { at: 'D', size: .8 }], [1.0, 'dust', { at: 'D', size: .6 }], [.42, 'lines', { until: .8, amount: .6 }]], stop: [[.43, .14]] },
    { id: 'choki', name: 'かち上げ', crash: 1.3, end: 2.3,
      A: [...rush(), [.6, { lift: .5, y: 1.25, pitch: -.14 }, 'out'], [.95, { y: 1, pitch: 0 }], [1.8, { lift: .46 }]],
      D: [[.4, { hold: 1 }], [.56, { hold: 0, air: 1 }], [.92, { y: 7.4, z: 5.6, pitch: -1.7 }, 'out'], down(1.3, 8.2)],
      cam: [[0, {}], [.5, { dist: 17 }], [.92, { dist: 23, ly: 4.6, lz: 3 }], [1.3, { ly: 2.6, lz: 4, dist: 21 }], [2.3, { az: -1.4 }]],
      fx: [[.4, 'hit', { at: 'D', size: .8 }], [.52, 'trail', { who: 'D', until: 1.3, width: 1.3 }], [1.3, 'slam', { at: 'D', size: .85 }], [1.34, 'dust', { at: 'D' }]], stop: [[.41, .08], [1.31, .1]] },
    { id: 'par', name: 'ふんばり', crash: 1.66, end: 2.6,
      A: [[.4, { z: -6.6, lift: .14, pitch: .05 }], [.52, { z: -7.4 }, 'out'], [.92, { z: -7.1, lift: .34, pitch: .1 }], [1.12, { lift: .5, pitch: -.12, yaw: .5, z: -6.4 }, 'out'], [1.7, { yaw: 0, pitch: 0 }], [2.2, { lift: .46 }]],
      D: [[.05, { walk: 1 }], [.4, { z: -1.9, walk: 1, lift: .2 }, 'in'], [.86, { z: -2.3, pitch: -.1, walk: 1 }], [.94, { walk: 0 }], [1.3, { y: 5.4, x: 1.2, z: 2.2, roll: 1.7, air: 1 }, 'out'], down(1.66, 5.8, 2.2)],
      cam: [[0, { lz: -2 }], [.45, { dist: 17, lz: -4.4 }], [1.0, { dist: 16.5 }], [1.3, { dist: 21, ly: 3.4, lz: -1 }], [1.66, { ly: 2.6, lz: 1.4 }], [2.6, { az: -1.72 }]],
      fx: [[.41, 'hit', { at: [0, 1.6, -4.4], size: 1 }], [.43, 'dust', { at: 'A' }], [.96, 'hit', { at: 'D', size: .9 }], [1.0, 'trail', { who: 'D', until: 1.66, width: 1.3 }], [1.66, 'slam', { at: 'D', size: .85 }], [1.7, 'dust', { at: 'D' }]], stop: [[.42, .12], [.97, .06], [1.67, .1]] },
    { id: 'aiko', name: 'あいこ', crash: .42, end: 1.7,
      A: [[.05, { walk: 1 }], [.4, { z: -3.4, walk: 1, lift: .3 }, 'in'], [.7, { z: -3.4, pitch: .1 }], [1.2, { z: -8, pitch: -.04, walk: 0 }, 'out'], [1.6, { pitch: 0, lift: .06 }]],
      D: [[.05, { walk: 1 }], [.4, { z: 1.4, walk: 1, lift: .3 }, 'in'], [.7, { z: 1.4, pitch: .1 }], [1.2, { z: 3.6, pitch: -.04, walk: 0 }, 'out'], [1.6, { pitch: 0, lift: .06 }]],
      cam: [[0, {}], [.42, { dist: 16.5, lz: -1 }], [1.2, { dist: 21, lz: -1.6 }]],
      fx: [[.42, 'hit', { at: [0, 1.7, -1], size: 1.6 }], [.44, 'dust', { at: [0, .3, -1] }], [.74, 'hit', { at: [0, 1.7, -1], size: .7 }]], stop: [[.43, .22]] },
    { id: 'oshidashi', name: '押し出し', crash: .42, end: 2.5,
      A: [...rush(.4, -1.4), [.62, { z: 1.2, pitch: .06 }, 'out'], [1.2, { z: 11, walk: 1, pitch: 0 }], [1.35, { walk: 0 }], [1.8, { lift: .5 }]],
      D: [[.4, {}], [.6, { z: 6.4, pitch: -.24 }, 'out'], [1.2, { z: 17.4, pitch: -.1, air: .6 }], [1.45, { z: 20, y: 1.8, pitch: -.9, air: 1 }, 'out'], [2.15, { z: 24.5, y: -11.4, pitch: -P * 1.1, air: 1 }, 'in']],
      cam: [[0, {}], [.45, { dist: 17.5, lz: 1 }], [1.2, { dist: 25, lz: 12, az: -1.95, el: .2 }], [2.15, { dist: 27, lz: 14, ly: .5 }]],
      fx: [[.42, 'hit', { at: 'D', size: 1.8 }], [.44, 'dust', { at: 'D' }], [.7, 'dust', { at: 'D', size: .8 }], [1.0, 'dust', { at: 'D', size: .8 }], [.42, 'lines', { until: 1.2, amount: .7 }], [2.15, 'dust', { at: 'D' }]], stop: [[.43, .2]] },
  ];
  for (const w of BASE) { w.kind = 'base'; w.cut = 0; }
  const CRASH = { gachirin: 1.45, tenrai: 3.05, uzushio: 3.12, marunoko: 3.15, kinkui: 2, ryusei: 2.1, kusanagi: 1.86, senju: 2.2, dandangai: 2.95, hoshikudaki: 4.3, nijibashi: 1.95, nanairo: 3.5, mitsumata: 2.9, kazan: 2.5, wakatake: 1.85, tsukitachi: 2.45, otedama: 3.2, taizan: 3.2 }; // 技の決まる瞬間。対戦では、ここで体力が減る
  for (const w of LIST) { w.cut = w.kind === 'super' ? CUT.len : 0; w.crash = CRASH[w.id]; }

  // ---- 振り付けの読み取り ----
  const tracks = (rows, base) => { const out = {}, start = Math.min(0, rows[0][0]); let was = start; for (const k in base) out[k] = [[-9, base[k], 'lin']]; for (const [t, set, ease = 'io'] of rows) { for (const k in set) if (k !== 'yd' && k !== 'zd') { const l = out[k], z = l.at(-1); if (z[0] < was && t > start) l.push([was, z[1], 'lin', true]); l.push([t, set[k], ease]); } was = t; } return out; };
  const read = (keys, t) => { let i = keys.length - 1; while (i > 0 && keys[i][0] > t) i--; const a = keys[i], b = keys[i + 1]; if (!b) return a[1]; return a[1] + (b[1] - a[1]) * EASE[b[2]](Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1e-6)))); };

  // 1匹分。胴の中心で回せるように包み、脚のばたつき・上翅・後翅を足す
  function fighter(THREE, model) {
    const g = new THREE.Group(), C = [0, 1, -.6], { root, body, head, elytra, rig } = model; g.add(root); root.scale.setScalar(1); root.position.set(-C[0], -C[1], -C[2]); g.rotation.order = 'YXZ';
    const tip = new THREE.Vector3(), v = new THREE.Vector3(); let far = 0, thin = false; model.pose('rest', 0); g.updateMatrixWorld(true);
    const weapon = head.children.some(o => o.name === 'cephalic_horn') ? /^cephalic_horn/ : model.jaws.L ? /^mandible/ : /^head_shell/;
    head.traverse(o => { if (!o.isMesh || !weapon.test(o.name)) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { head.worldToLocal(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); if (v.length() > far) { far = v.length(); tip.copy(v); } } });
    tip.x = 0; const grip = tip.clone().multiplyScalar(.74), wings = {}, e = new THREE.Euler(), q = new THREE.Quaternion();
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.bezierCurveTo(2, .9, 5.4, .8, 6.4, -.5); shape.bezierCurveTo(6.2, -1.9, 3, -2.3, 0, -1.2); shape.closePath();
    const film = new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }), wg = new THREE.ShapeGeometry(shape, 14); wg.rotateX(-Math.PI / 2);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) { const w = wings[n] = new THREE.Group(); w.position.copy(elytra[n].position); w.position.y -= .1; w.scale.x = s; for (const k of [0, 1]) { const m = new THREE.Mesh(wg, film); m.name = 'hindwing_' + n; w.add(m); } body.add(w); }
    const set = (s, t, run = 0) => { // s: 振り付けの値  run: 走った距離
      model.pose('lift', Math.min(.999, Math.max(0, s.lift)), s.walk > 0 && { p: run / model.stride, k: EASE.io(Math.min(1, s.walk * 4)) }, s.lean);
      rig.forEach((l, i) => { const side = l.H.x > 0 ? 1 : -1, w = s.air * .5; if (w || s.curl) l.f.quaternion.multiply(q.setFromEuler(e.set(Math.sin(t * 17 + i * 2.1) * w - s.curl * .5, Math.cos(t * 13 + i * 1.7) * w * side, 0))); if (s.curl) l.t.quaternion.multiply(q.setFromEuler(e.set(s.curl * .9, 0, 0))); });
      for (const [k, n] of [[1, 'L'], [-1, 'R']]) { elytra[n].rotation.set(.55 * s.wings, -1.05 * s.wings * k, -.3 * s.wings * k); const w = wings[n]; w.visible = s.wings > .25; w.children.forEach((m, i) => { m.rotation.z = .3 + .75 * Math.sin(t * 95 + i * 1.6); m.rotation.y = .25 - .5 * (1 - s.wings); }); }
      const { size = 1, flat = 1 } = s, wide = 1 + (1 - flat) * .45; g.scale.setScalar(size); root.scale.set(wide, flat, wide); // 大きさと、ぺちゃんこ(足もとを基準につぶす)
      if (thin !== flat < .4) { thin = flat < .4; root.traverse(o => { if (o.isMesh) o.receiveShadow = !thin; }); } // 薄いと自分の影で黒くなるため
      g.visible = s.vis > .5;
    };
    return { g, model, grip, tip, set, film, height: far };
  }

  // 技1つ分の計算。state(t) は A と D を時刻 t の姿にして、読み取った値を返す
  function plan(THREE, move, A, D) {
    const Q = () => new THREE.Quaternion(), V = () => new THREE.Vector3(), rows = move.cut ? [...INTRO, ...move.A] : move.A, a = tracks(rows, START.A), d = tracks(move.D, START.D), c = tracks(move.cam, START.cam), eul = (y, p, r) => new THREE.Euler(p, y, r, 'YXZ');
    const holds = []; d.hold.forEach(([t, v], i) => { if (v === 1 && d.hold[i - 1][1] === 0) holds.push([t, move.end + 9]); if (v === 0 && holds.length && i) holds.at(-1)[1] = t; });
    const all = (keys, t) => { const o = {}; for (const k in keys) o[k] = read(keys[k], t); return o; };
    let road = null; const far = t => { if (!road) return 0; const u = Math.min(road.length - 1, Math.max(0, (t + move.cut) * 240)), i = Math.floor(u); return road[i] + ((road[i + 1] ?? road[i]) - road[i]) * (u - i); };
    const placeA = t => { const s = all(a, t); A.set(s, t, far(t)); A.g.position.set(s.x, s.y, s.z); A.g.quaternion.setFromEuler(eul(s.yaw, s.pitch, s.roll)); A.g.updateMatrixWorld(true); return s; };
    const held = s => { const m = A.model.head.matrixWorld, rot = Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)); return { p: A.grip.clone().add(new THREE.Vector3(s.gx, s.gy, s.gz)).applyMatrix4(m), q: rot.multiply(Q().setFromEuler(eul(s.gyaw, s.gpitch, s.groll))) }; };
    // 相手の位置から攻め手の位置を決める
    for (const [key, k] of [['yd', 'y'], ['zd', 'z']]) {
      rows.forEach(([t, set, ease = 'io'], i) => {
        if (!(key in set)) return; const was = i ? rows[i - 1][0] : 0, row = [t, 0, ease], before = a[k].filter(r => r[0] <= was), after = a[k].filter(r => r[0] > t);
        a[k] = [...before, [was, read(before, was), 'lin'], row, ...after]; placeA(t); row[1] = Math.max(k === 'y' ? .7 : -99, set[key] - held(all(d, t)).p[k]); for (const r of after) { if (!r[3]) break; r[1] = row[1]; }
      });
    }
    { const list = [0]; let x = read(a.x, -move.cut), z = read(a.z, -move.cut); for (let i = 1; i <= (move.end + move.cut) * 240; i++) { const t = i / 240 - move.cut, u = read(a.x, t), v = read(a.z, t); list.push(list[i - 1] + Math.hypot(u - x, v - z)); x = u; z = v; } road = list; } // 走った距離。足運びはこれに合わせる
    // 放した瞬間の位置と向きから、次の振り付けへつなぐ
    const loose = holds.filter(h => h[1] <= move.end).map(([, t1]) => {
      placeA(t1); const { p, q } = held(all(d, t1 - 1e-6)), t0 = holds.find(h => h[1] === t1)[0];
      for (const k of ['x', 'y', 'z']) { // つかむ瞬間までは元の位置、放した瞬間からは放した位置を起点にする
        const before = d[k].filter(r => r[0] <= t0), after = d[k].filter(r => r[0] > t1); for (const r of after) { if (!r[3]) break; r[1] = p[k]; }
        d[k] = [...before, [t0, read(before, t0), 'lin'], [t1, p[k], 'lin'], ...after];
      }
      const next = move.D.find(r => r[0] > t1 && ['yaw', 'pitch', 'roll'].some(k => k in r[1])); if (!next) return { t1, t2: 99, q, to: q, ease: 'lin', spin: 0 };
      const s = all(d, next[0]); return { t1, t2: next[0], q, to: Q().setFromEuler(eul(s.yaw, s.pitch, s.roll)), ease: next[2] || 'io', spin: s.spin };
    });
    const state = t => {
      const sa = placeA(t), sd = all(d, t), h = holds.find(h => t >= h[0] && t < h[1]), l = loose.find(l => t >= l.t1 && t < l.t2); D.set(sd, t + .37);
      const p = D.g.position.set(sd.x, sd.y, sd.z), q = D.g.quaternion.setFromEuler(eul(sd.yaw, sd.pitch, sd.roll));
      if (l) q.copy(l.q).slerp(l.to, EASE[l.ease]((t - l.t1) / (l.t2 - l.t1)));
      if (h) { const g = held(sd), k = Math.min(1, (t - h[0]) / .16); p.lerp(g.p, k); q.slerp(g.q, k); p.y = Math.max(p.y, Math.min(.72, sd.y)); }
      D.g.updateMatrixWorld(true); return { A: sa, D: sd };
    };
    const step = 1 / 60, path = { A: [], D: [] }, n = Math.ceil((move.end + move.cut) / step); for (let i = 0; i <= n; i++) { state(-move.cut + i * step); path.A.push(A.g.position.clone()); path.D.push(D.g.position.clone()); }
    const where = (who, t) => { const u = Math.min(n, Math.max(0, (t + move.cut) / step)), i = Math.floor(u), l = path[who]; return l[i].clone().lerp(l[Math.min(n, i + 1)], u - i); };
    const eye = t => { const s = all(c, t), pa = where('A', t), pd = where('D', t), at = V().set(s.lx, s.ly, s.lz).addScaledVector(pa, s.fa).addScaledVector(pd, s.fd); return { ...s, at, from: V().set(Math.sin(s.az) * Math.cos(s.el), Math.sin(s.el), Math.cos(s.az) * Math.cos(s.el)) }; };
    return { state, where, eye, holds };
  }
  const pace = (move, t) => { for (const [at, sec] of move.stop || []) if (t >= at && t < at + .03) return .03 / sec; return 1; }; // 当たった瞬間だけ時間を止める
  return { LIST, BASE, START, CUT, EASE, fighter, plan, pace };
})();
if (typeof module !== 'undefined') module.exports = Waza;
