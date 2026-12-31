// tools/render-cards.cjs がモデルから測った寸法(cm)
const SIZES = {
  "kabuto": {
    "length": 7.3,
    "weapon": 3.4,
    "leg": 3.6,
    "height": 3.5
  },
  "noko": {
    "length": 6.2,
    "weapon": 2.3,
    "leg": 3.3,
    "height": 1.6
  },
  "ougon": {
    "length": 7,
    "weapon": 2.2,
    "leg": 3.1,
    "height": 1.9
  },
  "golofa": {
    "length": 6.3,
    "weapon": 3,
    "leg": 6.1,
    "height": 3.9
  },
  "hercules": {
    "length": 13.5,
    "weapon": 6.6,
    "leg": 6.1,
    "height": 4.4
  },
  "niji": {
    "length": 7,
    "weapon": 2.5,
    "leg": 3.2,
    "height": 2.4
  },
  "caucasus": {
    "length": 10.7,
    "weapon": 4.7,
    "leg": 6.5,
    "height": 4.6
  },
  "giraffa": {
    "length": 10.5,
    "weapon": 4.9,
    "leg": 4.6,
    "height": 2.2
  },
  "elephas": {
    "length": 10.8,
    "weapon": 4.2,
    "leg": 5.8,
    "height": 3.8
  },
  "miyama": {
    "length": 6.8,
    "weapon": 2.9,
    "leg": 3.7,
    "height": 1.6
  },
  "goliath": {
    "length": 9.4,
    "weapon": 2,
    "leg": 7,
    "height": 3.7
  },
  "palawan": {
    "length": 8.7,
    "weapon": 3.4,
    "leg": 4.5,
    "height": 1.8
  },
  "gohon": {
    "length": 8.6,
    "weapon": 3.2,
    "leg": 4.5,
    "height": 3
  },
  "tenaga": {
    "length": 5.8,
    "weapon": 0,
    "leg": 7.8,
    "height": 2.7
  },
  "tarandus": {
    "length": 8.5,
    "weapon": 2.7,
    "leg": 4.5,
    "height": 2.2
  },
  "metallifer": {
    "length": 8.1,
    "weapon": 4.5,
    "leg": 3,
    "height": 1.3
  },
  "grant": {
    "length": 7,
    "weapon": 2.7,
    "leg": 2.9,
    "height": 2.5
  },
  "sacer": {
    "length": 3.2,
    "weapon": 0,
    "leg": 1.9,
    "height": 1.5
  },
  "neptune": {
    "length": 13.5,
    "weapon": 6.5,
    "leg": 5.2,
    "height": 4.7
  },
  "okuwa": {
    "length": 7.3,
    "weapon": 2.4,
    "leg": 3.5,
    "height": 1.6
  }
};
if (typeof module !== 'undefined') module.exports = SIZES;
