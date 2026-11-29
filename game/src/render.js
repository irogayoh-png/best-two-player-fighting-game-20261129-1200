// render.js — semua gambar TUMBUK SENJA: panggung Candi Senja, dua pendekar
// (digambar prosedural dari bentuk — tanpa file gambar), HUD, dan semua layar.
// Satu-satunya file yang menyentuh canvas.
import { VIEW, PALETTE, CONTROLS_TEXT } from './config.js';
import { bodyHeight } from './physics.js';

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- panggung: Candi Senja saat matahari terbenam ----------
function drawStage(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.8, PALETTE.skyLow);
  g.addColorStop(1, '#3a1f33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Matahari terbenam.
  const sunY = 430 + Math.sin(time * 0.002) * 3;
  const sg = ctx.createRadialGradient(1080, sunY, 10, 1080, sunY, 150);
  sg.addColorStop(0, 'rgba(255, 217, 160, 0.95)');
  sg.addColorStop(0.4, 'rgba(255, 170, 90, 0.45)');
  sg.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(900, sunY - 160, 360, 320);
  disc(ctx, 1080, sunY, 46, PALETTE.sun);

  // Siluet candi jauh (gelap, tidak mengganggu sprite).
  ctx.fillStyle = PALETTE.templeFar;
  drawTemple(ctx, 90, 600, 0.8);
  drawTemple(ctx, 1080, 600, 1.05);
  ctx.fillStyle = PALETTE.templeNear;
  drawTemple(ctx, 300, 600, 0.55);
  drawTemple(ctx, 880, 600, 0.6);

  // Lantai arena.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, VIEW.ground, VIEW.width, VIEW.height - VIEW.ground);
  ctx.fillStyle = PALETTE.floorLine;
  ctx.fillRect(0, VIEW.ground, VIEW.width, 4);
  ctx.fillStyle = 'rgba(245, 233, 208, 0.10)';
  ctx.fillRect(0, VIEW.ground + 34, VIEW.width, 2);
  // Garis tengah arena.
  ctx.fillStyle = 'rgba(245, 233, 208, 0.25)';
  ctx.fillRect(VIEW.width / 2 - 1, VIEW.ground + 4, 2, 116);
}

function drawTemple(ctx, cx, baseY, s) {
  // Candi bertingkat sederhana: 3 undakan + atap.
  const w = 190 * s;
  ctx.fillRect(cx - w / 2, baseY - 60 * s, w, 60 * s);
  ctx.fillRect(cx - w * 0.36, baseY - 108 * s, w * 0.72, 48 * s);
  ctx.fillRect(cx - w * 0.22, baseY - 148 * s, w * 0.44, 40 * s);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.2, baseY - 148 * s);
  ctx.lineTo(cx, baseY - 178 * s);
  ctx.lineTo(cx + w * 0.2, baseY - 148 * s);
  ctx.closePath();
  ctx.fill();
}

// ---------- pendekar ----------
function drawFighter(ctx, f, time) {
  const d = f.def;
  const s = d.heightScale;
  // Bayangan.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, VIEW.ground + 8, 46 * d.bulk, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);

  // Pose K.O. / terbaring: gambar tubuh horizontal.
  if (f.state === 'ko' || f.state === 'down') {
    limb(ctx, -6, -14, -78, -10, 30 * d.bulk, d.cloth);
    disc(ctx, -88, -12, 14, d.skin);
    limb(ctx, -6, -14, 26, -4, 11, d.clothDark); // kaki
    limb(ctx, -6, -14, 30, -22, 11, d.clothDark);
    limb(ctx, -40, -16, -58, -34, 9, d.skin); // lengan tergeletak
    ctx.fillStyle = d.accent;
    ctx.fillRect(-102, -20, 28, 5);
    ctx.restore();
    return;
  }

  const bob = f.state === 'idle' ? Math.sin(time * 0.06 + f.side) * 2 : 0;
  const crouch = f.crouching || f.state === 'block' ? 10 : 0;
  const hipY = -78 * s + crouch;
  const shoulderY = -128 * s + crouch + bob * 0.4;
  const headY = -148 * s + crouch + bob * 0.5;
  const lean = f.state === 'hit' ? -0.22 : f.state === 'attack' && f.move?.id === 'lunge' ? 0.22 : 0;
  ctx.rotate(lean);

  // Kaki.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 12 : 0;
  const air = !f.onGround;
  if (air) {
    limb(ctx, 0, hipY, -12, -34, 11, d.clothDark);
    limb(ctx, 0, hipY, 14, -40, 11, d.clothDark);
  } else if (f.state === 'attack' && f.move?.id === 'sweep') {
    // Sapuan: satu kaki lurus ke depan, badan merunduk.
    limb(ctx, 0, hipY, -14, -2, 12, d.clothDark);
    limb(ctx, 0, hipY, 58, -6, 12, d.clothDark);
  } else {
    limb(ctx, 0, hipY, -12 + step, 0, 12, d.clothDark);
    limb(ctx, 0, hipY, 12 - step, 0, 12, d.clothDark);
  }

  // Torso (lebar mengikuti bulk: BARA kekar, NILA ramping).
  limb(ctx, 0, hipY, 2, shoulderY, 36 * d.bulk, d.cloth);
  // Sabuk / selendang.
  ctx.strokeStyle = d.sash;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-17 * d.bulk, hipY - 4);
  ctx.lineTo(17 * d.bulk, hipY - 10);
  ctx.stroke();

  // Kepala + ikat kepala.
  disc(ctx, 5, headY, 15, d.skin);
  ctx.fillStyle = d.accent;
  ctx.fillRect(-9, headY - 8, 28, 6);
  if (d.id === 'bara') {
    // Sanggul pendekar bara.
    disc(ctx, 2, headY - 15, 6, '#2a1a12');
    limb(ctx, 2, headY - 15, -6, -26, 3, d.accent);
  } else {
    // Kuncir penari badai menjuntai ke belakang.
    limb(ctx, -8, headY - 6, -26, headY + 22, 5, '#2a1a12');
    disc(ctx, -26, headY + 24, 4, '#2a1a12');
  }

  // Lengan sesuai pose.
  drawArms(ctx, f, shoulderY, headY, s);
  ctx.restore();
}

function drawArms(ctx, f, shoulderY, headY, s) {
  const d = f.def;
  const m = f.move;
  // Progres jurus: 0 wind-up -> 1 pukul penuh -> kembali.
  let ext = 0;
  if (f.state === 'attack' && m) {
    if (f.moveT < m.startup) ext = 0.25;
    else if (f.moveT < m.startup + m.active) ext = 1;
    else ext = 0.45;
  }
  const guardX = 22;
  const guardY = shoulderY + 16;

  if (f.state === 'win') {
    // Satu lengan terangkat ke atas.
    limb(ctx, 0, shoulderY, 26, shoulderY - 52, 10, d.skin);
    disc(ctx, 26, shoulderY - 54, 8, d.skin);
    limb(ctx, 0, shoulderY, -18, shoulderY + 22, 10, d.clothDark);
    return;
  }
  if (f.state === 'hit') {
    limb(ctx, 0, shoulderY, -14, shoulderY - 34, 10, d.skin);
    limb(ctx, 0, shoulderY, 20, shoulderY - 26, 10, d.skin);
    return;
  }
  if (f.state === 'block') {
    // Dua lengan menyilang di depan dada — blokir yang terbaca.
    limb(ctx, 0, shoulderY, 24, shoulderY + 26, 11, d.skin);
    limb(ctx, 0, shoulderY, 24, shoulderY + 6, 11, d.skin);
    disc(ctx, 24, shoulderY + 26, 7, d.skin);
    return;
  }
  if (f.state === 'attack' && m) {
    if (m.id === 'jab' || m.id === 'lunge' || m.id === 'heavy') {
      // Pukulan lurus ke depan; heavy memakai kepalan besar + badan miring.
      const reach = 34 + m.range * 0.62 * ext;
      const fistR = m.id === 'heavy' ? 13 : 9;
      limb(ctx, 0, shoulderY, reach * 0.7, shoulderY + 8, 11, d.skin);
      limb(ctx, reach * 0.7, shoulderY + 8, reach, shoulderY + 6, 10, d.skin);
      disc(ctx, reach, shoulderY + 6, fistR, d.skin);
      // Lengan belakang menjaga.
      limb(ctx, 0, shoulderY, -14, guardY, 10, d.clothDark);
      return;
    }
    if (m.id === 'upper') {
      const up = 58 * ext;
      limb(ctx, 0, shoulderY, 16, shoulderY - up, 11, d.skin);
      disc(ctx, 16, shoulderY - up - 4, 10, d.skin);
      limb(ctx, 0, shoulderY, -14, guardY, 10, d.clothDark);
      return;
    }
    // sweep: lengan menjaga keseimbangan ke belakang.
    limb(ctx, 0, shoulderY, -22, shoulderY + 10, 10, d.skin);
    limb(ctx, 0, shoulderY, 18, guardY, 10, d.clothDark);
    return;
  }
  // Guard standar: dua kepalan di depan dada.
  limb(ctx, 0, shoulderY, 14, guardY, 10, d.skin);
  limb(ctx, 0, shoulderY, guardX, guardY + 12, 10, d.skin);
  disc(ctx, guardX, guardY + 12, 7, d.skin);
}

// ---------- HUD ----------
function bar(ctx, x, y, w, h, frac, ghostFrac, fill, flip) {
  ctx.fillStyle = PALETTE.hudBack;
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  // Jejak damage (putih) yang menyusul turun.
  const gw = Math.max(0, w * ghostFrac);
  ctx.fillStyle = 'rgba(255, 240, 220, 0.75)';
  if (flip) ctx.fillRect(x + w - gw, y, gw, h);
  else ctx.fillRect(x, y, gw, h);
  // HP.
  const fw = Math.max(0, w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (flip) { grad.addColorStop(0, '#2fb3e8'); grad.addColorStop(1, '#4dd7ff'); }
  else { grad.addColorStop(0, '#ff7a3c'); grad.addColorStop(1, '#ffb03a'); }
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  // Garis 25% sebagai penanda.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + w * 0.25 - 1, y, 2, h);
  ctx.fillRect(x + w * 0.5 - 1, y, 2, h);
  ctx.fillRect(x + w * 0.75 - 1, y, 2, h);
}

function pips(ctx, cx, y, won, color) {
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 26, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(245,233,208,0.25)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHUD(ctx, g) {
  const bw = 470, bh = 24, by = 30;
  bar(ctx, 40, by, bw, bh, g.p1.hp / 100, g.dispHp1 / 100, null, false);
  bar(ctx, 1280 - 40 - bw, by, bw, bh, g.p2.hp / 100, g.dispHp2 / 100, null, true);
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('BARA', 40, by - 8);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('Pendekar Bara · P1', 130, by - 8);
  ctx.textAlign = 'right';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('NILA', 1240, by - 8);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('P2 · Penari Badai', 1150, by - 8);
  pips(ctx, 40, by + 44, g.p1.roundsWon, '#ffb03a');
  pips(ctx, 1280 - 40 - 52, by + 44, g.p2.roundsWon, '#4dd7ff');

  // Timer tengah.
  ctx.fillStyle = PALETTE.hudBack;
  ctx.beginPath();
  ctx.arc(640, 42, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(g.timerSeconds()), 640, 52);

  // Footer kontrol.
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245, 233, 208, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText(CONTROLS_TEXT.p1 + '    ·    ' + CONTROLS_TEXT.p2, 640, 700);
}

// ---------- overlay ----------
function banner(ctx, text, sub, color = '#f5e9d0', size = 72) {
  ctx.textAlign = 'center';
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 10, 20, 0.9)';
  ctx.strokeText(text, 640, 300);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 300);
  if (sub) {
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 344);
    ctx.fillStyle = '#f5e9d0';
    ctx.fillText(sub, 640, 344);
  }
}

function button(ctx, r, label, hot) {
  ctx.fillStyle = hot ? '#ffb03a' : 'rgba(10, 6, 18, 0.8)';
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = hot ? '#1a0f14' : PALETTE.text;
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 8);
}

function statBar(ctx, x, y, w, label, value, color) {
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(label, x, y + 5);
  ctx.fillStyle = 'rgba(245,233,208,0.2)';
  ctx.fillRect(x + 70, y - 8, w, 12);
  ctx.fillStyle = color;
  ctx.fillRect(x + 70, y - 8, (w * value) / 5, 12);
}

function drawMenu(ctx, g) {
  ctx.fillStyle = 'rgba(12, 7, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = '900 88px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20, 10, 20, 0.9)';
  ctx.strokeText('TUMBUK SENJA', 640, 130);
  const tg = ctx.createLinearGradient(380, 60, 900, 140);
  tg.addColorStop(0, '#ffb03a');
  tg.addColorStop(1, '#ff5a2a');
  ctx.fillStyle = tg;
  ctx.fillText('TUMBUK SENJA', 640, 130);
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Duel Dua Pendekar — game fighting 2 pemain, 1 keyboard', 640, 172);

  // Kartu petarung + mini-figurnya.
  const cards = [
    { x: 190, def: g.p1.def, name: 'BARA', title: 'Pendekar Bara', quote: '“Sekali pukul, bara menyala.”', color: '#ffb03a', fx: 330, face: 1 },
    { x: 700, def: g.p2.def, name: 'NILA', title: 'Penari Badai', quote: '“Angin tak pernah memukul dua kali.”', color: '#4dd7ff', fx: 950, face: -1 },
  ];
  for (const c of cards) {
    ctx.fillStyle = 'rgba(10, 6, 18, 0.66)';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(c.x, 210, 390, 300, 14);
    ctx.fill();
    ctx.stroke();
    const fake = { def: c.def, x: c.fx, y: 470, facing: c.face, state: 'idle', stateT: 0, move: null, moveT: 0, walkPhase: 0, crouching: false, onGround: true, side: 1 };
    drawFighter(ctx, fake, g.time);
    ctx.textAlign = 'center';
    ctx.fillStyle = c.color;
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText(c.name, c.x + 195, 260);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(c.title, c.x + 195, 288);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 600 15px system-ui, sans-serif';
    ctx.fillText(c.quote, c.x + 195, 496);
    statBar(ctx, c.x + 40, 320, 180, 'Power', c.def.stats.power, c.color);
    statBar(ctx, c.x + 40, 348, 180, 'Speed', c.def.stats.speed, c.color);
    statBar(ctx, c.x + 40, 376, 180, 'Reach', c.def.stats.reach, c.color);
  }
  ctx.fillStyle = '#ff5a2a';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('VS', 640, 380);

  // Kontrol lengkap.
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('P1 — A/D gerak · W lompat · S jongkok/blokir · F jab · G berat · H seruduk', 640, 548);
  ctx.fillText('P2 — ←/→ gerak · ↑ lompat · ↓ jongkok/blokir · K jab · L berat · ; seruduk', 640, 576);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('S+F sapuan rendah · S+G uppercut anti-lompat · tahan mundur = blokir (berdiri tahan mid/high, jongkok tahan low/mid)', 640, 606);
  button(ctx, g.buttons.start, 'MULAI — ENTER / KLIK', true);
  ctx.fillStyle = 'rgba(245, 233, 208, 0.6)';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Dibuat dari nol: gambar, gerakan, dan suara prosedural — tanpa aset pinjaman.', 640, 690);
}

// ---------- adegan utama ----------
export function drawScene(ctx, g) {
  ctx.save();
  if (g.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }
  drawStage(ctx, g.time);
  if (g.phase !== 'menu') {
    drawFighter(ctx, g.p1, g.time);
    drawFighter(ctx, g.p2, g.time);
    g.particles.draw(ctx);
    drawHUD(ctx, g);
  }
  ctx.restore();

  if (g.phase === 'menu') drawMenu(ctx, g);
  else if (g.phase === 'intro' && g.banner) banner(ctx, g.banner.text, g.banner.sub);
  else if (g.phase === 'fight' && g.banner) banner(ctx, g.banner.text, '', '#ffe066', 64);
  else if (g.phase === 'roundEnd' && g.banner) banner(ctx, g.banner.text, g.banner.sub, '#ff5a2a', 84);
  else if (g.phase === 'matchEnd') {
    ctx.fillStyle = 'rgba(12, 7, 20, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const w = g.winner;
    banner(ctx, `${w.def.name} MENANG!`, `${w.def.title} · ${g.p1.roundsWon} – ${g.p2.roundsWon} · “${w.def.quote}”`, w.def.id === 'bara' ? '#ffb03a' : '#4dd7ff', 76);
    button(ctx, g.buttons.rematch, 'TANDING ULANG — R / KLIK', true);
    ctx.fillStyle = 'rgba(245, 233, 208, 0.75)';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ronde terbaik dari 3 · M suara · P jeda', 640, 620);
  } else if (g.phase === 'paused') {
    ctx.fillStyle = 'rgba(12, 7, 20, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    banner(ctx, 'JEDA', 'Tekan P untuk lanjut', '#f5e9d0', 64);
  }
  // Tombol suara mungil di pojok kanan bawah.
  ctx.fillStyle = 'rgba(10, 6, 18, 0.7)';
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(g.buttons.mute.x, g.buttons.mute.y, g.buttons.mute.w, g.buttons.mute.h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(g.audio.muted ? 'MUTE' : 'SUARA', g.buttons.mute.x + 22, g.buttons.mute.y + 18);
}

export { bodyHeight };
