// input.js — keyboard dua pemain + mouse, dengan deteksi tepi (baru ditekan).
// P1: A/D gerak, W lompat, S jongkok/blokir, F jab, G berat, H seruduk.
// P2: panah gerak/lompat/jongkok, K jab, L berat, ; (titik koma) seruduk.
// Kombinasi jongkok: S+F sapuan rendah, S+G uppercut (P2: ↓+K / ↓+L).
// Mouse: klik tombol menu (MULAI / TANDING ULANG) dan tombol suara.
const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown',
  jab: 'KeyK', heavy: 'KeyL', special: 'Semicolon',
};

export class Input {
  constructor(canvas) {
    this.down = new Set(); // tombol yang sedang ditahan
    this.pressed = new Set(); // tombol yang baru ditekan frame ini
    this.clicks = []; // {x, y} klik mouse frame ini (koordinat canvas)
    this.onFirstGesture = null; // dipanggil sekali saat interaksi pertama (audio)
    this._gestured = false;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
      this._gesture();
      if (e.code === 'Enter') this.pressed.add('Enter');
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => { this.down.clear(); });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (canvas.width / r.width);
      const y = (e.clientY - r.top) * (canvas.height / r.height);
      this.clicks.push({ x, y });
      this._gesture();
    });
  }

  _gesture() {
    if (!this._gestured) {
      this._gestured = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  // Dibaca sekali per frame oleh game.js.
  held(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); this.clicks.length = 0; }

  // Status gerak satu pemain: -1 kiri, 0 diam, +1 kanan (relatif layar).
  moveDir(keys) {
    const l = this.down.has(keys.left) ? -1 : 0;
    const r = this.down.has(keys.right) ? 1 : 0;
    return l + r;
  }

  // Serangan yang baru ditekan pemain ini frame ini, atau null.
  // Jongkok + jab = sapuan, jongkok + berat = uppercut.
  attackPressed(keys) {
    const crouch = this.down.has(keys.down);
    if (this.pressed.has(keys.jab)) return crouch ? 'sweep' : 'jab';
    if (this.pressed.has(keys.heavy)) return crouch ? 'upper' : 'heavy';
    if (this.pressed.has(keys.special)) return 'lunge';
    return null;
  }

  // Blokir = tahan arah menjauh lawan ATAU tahan bawah (jongkok).
  // facing: 1 menghadap kanan, -1 menghadap kiri.
  isBlocking(keys, facing) {
    const away = facing === 1 ? keys.left : keys.right;
    return this.down.has(away) || this.down.has(keys.down);
  }

  isCrouchBlocking(keys) { return this.down.has(keys.down); }
  jumpPressed(keys) { return this.pressed.has(keys.jump); }
}

export { P1_KEYS, P2_KEYS };
