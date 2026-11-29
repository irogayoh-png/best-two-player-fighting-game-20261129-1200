// fighters.js — identitas dua pendekar TUMBUK SENJA.
// Siluet dan warna dibuat berbeda sengaja: BARA pendekar bara yang kekar dan
// lambat tapi pukulannya berat; NILA penari badai yang ramping, cepat, dan
// jangkauannya panjang. Statistiknya menentukan match-up yang bisa dipelajari.
export const FIGHTERS = {
  bara: {
    id: 'bara',
    name: 'BARA',
    title: 'Pendekar Bara',
    quote: 'Sekali pukul, bara menyala.',
    // Warna: oranye bara + merah gelap + ikat kepala kuning.
    skin: '#e8a06a',
    cloth: '#c33d21',
    clothDark: '#7e2413',
    accent: '#ffb03a',
    sash: '#ffd23e',
    bulk: 1.12, // torso lebih lebar dari NILA
    heightScale: 1.04,
    walkSpeed: 3.0,
    jumpVelocity: -15.0,
    power: 1.15, // damage x1.15
    speed: 0.95, // recovery sedikit lebih lama
    reach: 0.95,
    stats: { power: 5, speed: 3, reach: 3 }, // untuk kartu menu (skala 1-5)
  },
  nila: {
    id: 'nila',
    name: 'NILA',
    title: 'Penari Badai',
    quote: 'Angin tak pernah memukul dua kali di tempat sama.',
    // Warna: biru laut + teal + selendang putih.
    skin: '#e9c39a',
    cloth: '#1f7fa8',
    clothDark: '#12506e',
    accent: '#4dd7ff',
    sash: '#eaf6ff',
    bulk: 0.88, // torso ramping
    heightScale: 0.97,
    walkSpeed: 3.7,
    jumpVelocity: -16.2,
    power: 0.9, // damage x0.9
    speed: 1.12, // recovery lebih cepat
    reach: 1.12, // jangkauan lebih panjang
    stats: { power: 3, speed: 5, reach: 5 },
  },
};

// Urutan duel selalu BARA (kiri, P1) lawan NILA (kanan, P2).
export const MATCHUP = ['bara', 'nila'];

export function fighterDef(id) {
  return FIGHTERS[id];
}
