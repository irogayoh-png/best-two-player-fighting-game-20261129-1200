// config.js — satu-satunya tempat angka tuning global TUMBUK SENJA tinggal.
// Semua sistem (fisika, ronde, HUD) membaca dari sini supaya satu perubahan
// terasa di seluruh game dan mudah diuji.
export const VIEW = {
  width: 1280,
  height: 720,
  ground: 600, // garis tanah (kaki petarung)
  left: 70, // batas arena kiri
  right: 1210, // batas arena kanan
};

export const MATCH = {
  timerSeconds: 60, // satu ronde paling lama 60 detik
  roundsToWin: 2, // best-of-3: pertama sampai 2 ronde menang
  maxRounds: 5, // pengaman: ronde ke-5 seri diputus total damage
  roundIntroFrames: 70, // banner "RONDE n" sebelum FIGHT
  roundEndFrames: 100, // banner K.O. / WAKTU HABIS sebelum ronde berikut
  koSlowFrames: 55, // gerak lambat saat K.O.
};

export const PHYSICS = {
  gravity: 0.85,
  jumpVelocity: -15.5,
  walkPush: 0.55, // dorongan saat kedua petarung bersentuhan
};

export const FEEL = {
  hitStopLight: 4, // frame beku saat jab mendarat
  hitStopHeavy: 7, // frame beku saat heavy / special mendarat
  shakeLight: 3, // guncang layar (px) saat pukulan ringan
  shakeHeavy: 7, // guncang layar (px) saat pukulan berat
  chipDamage: 1, // damage menembus blokir
};

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e07840',
  sun: '#ffd9a0',
  templeFar: '#4a2b52',
  templeNear: '#33203f',
  floor: '#241a2e',
  floorLine: '#3d2c50',
  hudBack: 'rgba(10, 6, 18, 0.72)',
  hudEdge: '#f5e9d0',
  text: '#f5e9d0',
  textDim: '#c9b8a3',
};

// Teks kontrol yang tampil di menu dan footer layar tarung.
export const CONTROLS_TEXT = {
  p1: 'P1  A/D gerak · W lompat · S blokir · F jab · G berat · H seruduk',
  p2: 'P2  ←/→ gerak · ↑ lompat · ↓ blokir · K jab · L berat · ; seruduk',
  start: 'ENTER / KLIK untuk mulai  ·  R tanding ulang  ·  M suara  ·  P jeda',
};
