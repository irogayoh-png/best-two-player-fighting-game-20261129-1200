// moves.js — tabel jurus. Setiap jurus punya jangkauan (range), startup,
// active, dan recovery yang berbeda: itulah yang membuat tiap jurus terasa
// beda dan match-up bisa dipelajari. Angka di sini dikali statistik petarung
// di fighters.js (power / speed / reach).
export const MOVES = {
  jab: {
    id: 'jab',
    label: 'Jab',
    startup: 4, // frame sebelum pukulan aktif
    active: 3, // frame pukulan bisa kena
    recovery: 9, // frame kaku setelah pukulan
    damage: 5,
    range: 64, // jangkauan dari dada petarung
    height: 'mid',
    knock: 2.5,
    stun: 11, // frame lawan kaku saat kena
    hitStop: 4,
    shake: 3,
    lunge: 0, // tidak maju saat menyerang
    spark: '#ffe066',
  },
  heavy: {
    id: 'heavy',
    label: 'Pukulan Berat',
    startup: 11,
    active: 4,
    recovery: 19,
    damage: 11,
    range: 92,
    height: 'mid',
    knock: 7,
    stun: 17,
    hitStop: 7,
    shake: 7,
    lunge: 2,
    spark: '#ffb03a',
  },
  sweep: {
    id: 'sweep',
    label: 'Sapuan Rendah',
    startup: 8,
    active: 4,
    recovery: 16,
    damage: 8,
    range: 98,
    height: 'low', // tidak bisa diblokir sambil berdiri tegak? diblokir jongkok
    knock: 4,
    stun: 14,
    hitStop: 5,
    shake: 4,
    lunge: 1,
    spark: '#ff7a4d',
  },
  upper: {
    id: 'upper',
    label: 'Uppercut',
    startup: 7,
    active: 5,
    recovery: 21,
    damage: 10,
    range: 72,
    height: 'high', // anti-lompat: kena lawan yang sedang melompat
    knock: 9,
    stun: 18,
    hitStop: 7,
    shake: 7,
    lunge: 0,
    spark: '#fff3b0',
  },
  lunge: {
    id: 'lunge',
    label: 'Seruduk',
    startup: 10,
    active: 6,
    recovery: 15,
    damage: 9,
    range: 118, // jurus terjauh: maju sambil menyerang
    height: 'mid',
    knock: 6,
    stun: 15,
    hitStop: 6,
    shake: 6,
    lunge: 7, // melesat ke depan saat startup
    spark: '#4dd7ff',
  },
};

// Jurus yang bisa dikeluarkan dari tiap tombol serang.
export const ATTACK_KEYS = {
  jab: 'jab',
  heavy: 'heavy',
  special: 'lunge', // tombol ketiga = seruduk jarak jauh
};

// Terapkan statistik petarung ke satu jurus: damage, jangkauan, dan recovery
// berubah sesuai pendekar — BARA memukul lebih keras, NILA lebih cepat dan jauh.
export function moveFor(fighter, moveId) {
  const base = MOVES[moveId];
  const recovery = Math.max(4, Math.round(base.recovery / fighter.speed));
  return {
    ...base,
    damage: Math.max(1, Math.round(base.damage * fighter.power)),
    range: Math.round(base.range * fighter.reach),
    recovery,
    total: base.startup + base.active + recovery,
  };
}

// Jurus mana yang keluar dari tombol yang ditekan.
export function moveIdForButton(button) {
  return ATTACK_KEYS[button] ?? null;
}
