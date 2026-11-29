// audio.js — efek suara sintetis lewat WebAudio, tanpa file suara.
// Semua bunyi dibuat dari osilator + noise saat dibutuhkan; context dibuat
// saat interaksi pertama (kebijakan autoplay browser).
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  _tone(freq, dur, type = 'sine', gain = 0.15, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch { /* suara gagal: game tetap jalan tanpa suara */ }
  }

  _noise(dur, gain = 0.12, freq = 1200, delay = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(f).connect(g).connect(this.ctx.destination);
      src.start(t0);
    } catch { /* abaikan */ }
  }

  punch(light = true) {
    if (light) { this._tone(160, 0.09, 'sine', 0.22, 60); this._noise(0.06, 0.1, 900); }
    else { this._tone(110, 0.16, 'sine', 0.3, 40); this._noise(0.12, 0.18, 600); }
  }

  blockClink() { this._tone(880, 0.06, 'square', 0.08, 620); this._noise(0.04, 0.06, 3000); }
  whoosh() { this._noise(0.12, 0.07, 1800); }
  jump() { this._tone(280, 0.12, 'sine', 0.08, 520); }
  bell() { this._tone(660, 0.5, 'sine', 0.16); this._tone(990, 0.4, 'sine', 0.1, null, 0.02); }
  koBoom() {
    this._tone(90, 0.5, 'sine', 0.35, 30);
    this._noise(0.4, 0.22, 500);
    this._tone(55, 0.6, 'triangle', 0.2, 28, 0.05);
  }
}
