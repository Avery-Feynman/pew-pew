// Memorable Tagalog one-liners & enemy banter for PEW PEW!

import { hasVoice } from './voice.js';

export const TAGALOG_LINES = {
  stageStart: [
    "Inyaaaa... trabaho na naman.",
    "Kape muna sana ako eh. Sige na nga, PEW PEW!",
    "Huwag niyo galawin ang headphones ko!",
    "Basta may dart sa noo, walang sablay 'to.",
    "Maynila, gising na! Oras na ng ratratan!",
    "Chill lang dapat ako ngayon eh..."
  ],
  kill: [
    "Walang personalan, trabaho lang.",
    "PEW PEW! Tapos ang usapan.",
    "Uwi ka na, pre!",
    "Isa pang pasaway, burado!",
    "Goodnight, boss!",
    "Bilis mo bumagsak ah!",
    "Sabi ko sa'yo, Indaun 'to!"
  ],
  crit: [
    "SAPUL SA NOO, PRE!",
    "BULLSEYE! Parang headphones ko!",
    "HEADSHOT! Walang kawala!",
    "Diretso tulog!"
  ],
  takedown: [
    "TULOG KA MUNA! Gun-Fu style!",
    "LAPIS LANG SAPAT NA!",
    "Huwag kang lalapit, boss!",
    "Akin na 'yang baril mo!",
    "Sipa + Pew Pew! Swabe!"
  ],
  gunThrow: [
    "Haha, POGI!",
    "SALO MO 'TO!!",
    "Catch, pre! Libre 'yan!",
    "Ubos bala? Ihagis ang baril!"
  ],
  dartStick: [
    "TARGET LOCKED! Parang noo ko!",
    "DART SA MUKHA! BOOM!",
    "Suction-cup justice, pre!"
  ],
  bulletTime: [
    "Teka... dahan-dahan lang.",
    "Kitang-kita ko lahat, boss!",
    "POKUS MODE! Walang kukurap!",
    "Matrix ng Maynila!"
  ],
  reload: [
    "Teka, reload muna!",
    "Sandali, ubos na bala!",
    "Wait lang pre, karga muna!"
  ],
  perfectReload: [
    "SWABE!! Ready na ulit!",
    "ANG BILIS! Indaun Approved reload!",
    "SAKTO SA TIMING! Ratratan ulit!"
  ],
  dodge: [
    "Iwas! Di mo ko mahuhuli!",
    "Muntik na 'yon ah!",
    "Galawang John Wick!",
    "Huli ka sa timing, pre!"
  ],
  hurt: [
    "ARAY!",
    "Inyaaaa!",
    "Aray! Bagong hoodie pa naman 'to!",
    "Huy! Bawal tamaan yung beard!",
    "Tsk! Malas niyo, galit na ko!",
    "Hoy! Ang mahal ng sneakers ko!"
  ],
  pickup: [
    "Uy, magandang laruan 'to ah!",
    "Akin na 'to! Salamat, boss!",
    "Upgrade! Indaun Approved!"
  ],
  waveClear: [
    "UBOS KAYO!! Indaun Approved!",
    "Malinis! Sino pa susunod?",
    "Ez lang 'yan, pre. Kape na!",
    "Tapos ang laban! Thumbs up!"
  ],
  bossIntro: [
    "DON CARLO: Ikaw pala si Indaun... tingnan natin kung uubra 'yang PEW PEW mo!",
    "INDAUN: Bossing, hindi mo dapat inistorbo ang chill ko."
  ],
  bossPhase2: [
    "DON CARLO: TAMA NA 'TO! LABAS ANG MINIGUN!!",
    "INDAUN: Ayun! Diyan tayo nagkakaintindihan!"
  ],
  bossDefeat: [
    "DON CARLO: Imposible... Indaun... Approved...",
    "INDAUN: Walang personalan, boss. PEW PEW!"
  ],
  gameOver: [
    "Inyaaaa... kailangan ko muna ng matapang na kape.",
    "Bawi tayo, pre! Nag-init pa lang ako eh!",
    "Tsk, nadulas yung sneakers ko sa ulan!"
  ],
  victory: [
    "Lahat ng sindikato sa Maynila — BURADO! INDAUN APPROVED!",
    "Tapos na ang trabaho. Makakapag-chill na rin sa wakas!"
  ],
  enemySpawn: [
    "UY! SI INDAUN 'YAN! HULIHIN!",
    "Banatan niyo yung may dart sa noo!",
    "Bosss, nandito na si Baba Yaga!",
    "Huwag kayong magpahuli sa baril niya!"
  ],
  enemyPanic: [
    "Aray ko pooo!",
    "Bosss, ang bilis niya!!",
    "Dapat nag-leave na lang ako ngayon!",
    "TAKBO! Ubos na tayo!",
    "Huy! Ang sakit ng dart na 'yon!"
  ],
  tambayCheer: [
    "UY! SI INDAUN 'YAN OH! PICTURAN MO!",
    "ANG LUPET MO, BOSS INDAUN!!",
    "Sabi ko na action star 'yan eh!",
    "IDOL!! PA-SELFIE MAMAYA!"
  ],
  tambayPanic: [
    "TABI! MAY PUTUKAN SA KANTO!",
    "Hala, yung kwek-kwek ko natapon!",
    "DAPA! DAPA! MAY BARILAN!",
    "Teka yung tsinelas ko naiwan!"
  ],
  snatcherRun: [
    "AKIN NA 'YANG PHONE MO!!",
    "TAKBO! AY, SI INDAUN PALA 'YAN!!",
    "HABOL KUNG KAYA MO, PRE!!",
    "SNATCHER COMING THROUGH!"
  ],
  snatcherCaught: [
    "Huli ka, snatcher! Balik mo 'yang cellphone!",
    "Bawal mandukot sa kanto ko, pre!",
    "SNATCHER BURADO! Indaun Approved justice!"
  ],
  brownoutWarn: [
    "Uy... kumukurap yung ilaw ah.",
    "Huwag ngayon, please lang..."
  ],
  brownout: [
    "BROWNOUT!! Kandila, kandila!",
    "Brownout?! Buti may flashlight ako!"
  ],
  windWarn: [
    "Uy, lumalakas ang hangin...",
    "Teka, yung buhok ko!"
  ],
  kwekBoom: [
    "SAYANG YUNG KWEK-KWEK!",
    "Extra suka, extra sabog!",
    "Luto na kayo, pre!"
  ],
  petDog: [
    "Good boy, Bantay! +Pokus!",
    "John Wick rule: bawal galawin si Bantay!"
  ],
  petCat: [
    "Swswswswsw! Ingat ka, Muning!",
    "Chill lang, Ming! Tapusin ko lang 'to."
  ]
};

export const COMBO_RANKS = [
  { min: 1,  label: "PEW PEW!",          quote: null },
  { min: 2,  label: "DALAWA!",           quote: "Dalawa! Isa pa!" },
  { min: 3,  label: "MAINIT NA!",        quote: "Tatlo! Mainit-init pa!" },
  { min: 5,  label: "ANG LUPET!",        quote: "UY! ANG LUPET! Sunod-sunod!" },
  { min: 8,  label: "BABA YAGA!",        quote: "BABA YAGA NG MAYNILA!!" },
  { min: 12, label: "INDAUN APPROVED!",  quote: "INDAUN APPROVED!! WALANG MAKAKAPIGIL!" }
];

export function pick(arr) {
  // Lines Indaun has actually recorded come up more often
  const voiced = arr.filter(hasVoice);
  if (voiced.length && Math.random() < 0.55) return voiced[Math.floor(Math.random() * voiced.length)];
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getComboRank(combo) {
  let rank = COMBO_RANKS[0];
  for (const r of COMBO_RANKS) {
    if (combo >= r.min) rank = r;
  }
  return rank;
}
