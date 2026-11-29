// ai.js — autopilot untuk playtest dan mode demo.
// Bukan lawan "pintar": ia mendekat saat jauh, menyerang saat dalam jangkauan,
// kadang blokir saat lawan menyerang, kadang lompat. Cukup untuk memainkan
// satu ronde penuh sampai ada pemenang tanpa input manusia.
export class FighterAI {
  constructor() {
    this.plan = null; // {dir, jump, attack, block, crouch, until}
    this.cooldown = 0; // frame sebelum rencana boleh diganti
  }

  // Mengembalikan aksi frame ini: {dir, jump, attack, block, crouch}.
  // dir relatif layar (-1/0/+1); attack = id jurus atau null.
  decide(me, foe, frame) {
    if (this.cooldown > 0) {
      this.cooldown -= 1;
      return this._emit(me, foe);
    }
    this.cooldown = 8 + Math.floor(Math.random() * 8);
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 1 : -1;
    const foeAttacking = foe.state === 'attack';
    const inRange = dist < 120;
    const r = Math.random();

    if (me.state === 'hit' || me.state === 'ko' || me.state === 'down') {
      this.plan = { dir: 0, jump: false, attack: null, block: false, crouch: false };
      return this.plan;
    }
    // Bertahan: lawan menyerang dari dekat -> kadang blokir.
    if (foeAttacking && dist < 170 && r < 0.4) {
      this.plan = { dir: 0, jump: false, attack: null, block: true, crouch: r < 0.15 };
      return this.plan;
    }
    // Menyerang saat dalam jangkauan.
    if (inRange) {
      if (r < 0.5) {
        const pick = Math.random();
        const move = pick < 0.42 ? 'jab' : pick < 0.62 ? 'heavy' : pick < 0.78 ? 'sweep' : pick < 0.88 ? 'upper' : 'lunge';
        this.plan = { dir: 0, jump: false, attack: move, block: false, crouch: move === 'sweep' || move === 'upper' };
        return this.plan;
      }
      // Kadang mundur selangkah untuk membaca lawan.
      if (r < 0.6) {
        this.plan = { dir: -toward, jump: false, attack: null, block: false, crouch: false };
        return this.plan;
      }
      this.plan = { dir: 0, jump: false, attack: null, block: false, crouch: false };
      return this.plan;
    }
    // Jauh: mendekat; kadang seruduk untuk menutup jarak, kadang lompat.
    if (dist > 320 && r < 0.12) {
      this.plan = { dir: 0, jump: false, attack: 'lunge', block: false, crouch: false };
      return this.plan;
    }
    if (r < 0.05) {
      this.plan = { dir: toward, jump: true, attack: null, block: false, crouch: false };
      return this.plan;
    }
    this.plan = { dir: toward, jump: false, attack: null, block: false, crouch: false };
    return this.plan;
  }

  _emit() {
    return this.plan ?? { dir: 0, jump: false, attack: null, block: false, crouch: false };
  }
}
