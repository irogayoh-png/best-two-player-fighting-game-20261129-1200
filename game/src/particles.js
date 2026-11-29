// particles.js — percikan pukulan, debu pijakan, dan teks melayang.
// Semua efek digambar prosedural (bentuk + garis), tanpa file gambar.
export class Particles {
  constructor() {
    this.list = []; // {x, y, vx, vy, life, maxLife, size, color, shape, gravity}
    this.texts = []; // {x, y, life, text, color, size}
  }

  burst(x, y, color, count = 14, speed = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.list.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5,
        life: 16 + Math.random() * 10, maxLife: 26,
        size: 2 + Math.random() * 4, color,
        shape: Math.random() < 0.5 ? 'spark' : 'dot', gravity: 0.25,
      });
    }
  }

  // Percikan blokir: kecil, biru, menyebar ke samping.
  blockSpark(x, y, facing) {
    for (let i = 0; i < 10; i++) {
      this.list.push({
        x, y: y - Math.random() * 60,
        vx: -facing * (2 + Math.random() * 4), vy: (Math.random() - 0.7) * 3,
        life: 10 + Math.random() * 6, maxLife: 16,
        size: 2 + Math.random() * 2, color: '#7fd4ff',
        shape: 'dot', gravity: 0.1,
      });
    }
  }

  dust(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 40, y: y - Math.random() * 4,
        vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.2,
        life: 14 + Math.random() * 8, maxLife: 22,
        size: 3 + Math.random() * 4, color: 'rgba(190,170,150,0.5)',
        shape: 'dot', gravity: -0.02,
      });
    }
  }

  // Ledakan K.O.: besar, dua warna, plus cincin.
  koBurst(x, y) {
    this.burst(x, y - 90, '#ffd23e', 30, 9);
    this.burst(x, y - 90, '#ff5a2a', 22, 7);
    this.list.push({
      x, y: y - 90, vx: 0, vy: 0, life: 24, maxLife: 24,
      size: 10, color: '#ffffff', shape: 'ring', gravity: 0,
    });
  }

  popup(x, y, text, color, size = 26) {
    this.texts.push({ x, y, life: 34, text, color, size });
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life -= 1;
      if (p.shape === 'ring') p.size += 6;
    }
    this.list = this.list.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.y -= 1.1;
      t.life -= 1;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.shape === 'spark') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 2, p.y - p.vy * 2);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 18);
      ctx.font = `900 ${t.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(20,10,20,0.85)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
