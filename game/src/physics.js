// physics.js — tubuh petarung: gerak, lompat, gravitasi, hadap-hadapan,
// dan dorongan saat dua tubuh bersentuhan. Tidak ada logika damage di sini.
import { VIEW, PHYSICS } from './config.js';

// Lebar tubuh (px) untuk tabrakan; tinggi mengikuti skala petarung.
export function bodyWidth(f) { return 62 * f.def.bulk; }
export function bodyHeight(f) { return 168 * f.def.heightScale; }

// Kotak tubuh untuk tabrakan jurus (x = tengah kaki, y = kaki).
export function bodyBox(f) {
  const w = bodyWidth(f);
  const h = bodyHeight(f);
  return { x: f.x - w / 2, y: f.y - h, w, h };
}

export function createFighter(def, side) {
  const startX = side === 1 ? 380 : 900;
  return {
    def,
    side, // 1 = P1 kiri, 2 = P2 kanan
    x: startX,
    y: VIEW.ground,
    vx: 0,
    vy: 0,
    facing: side === 1 ? 1 : -1,
    hp: 100,
    state: 'idle', // idle | walk | jump | attack | block | hit | ko | down | win
    stateT: 0, // frame dalam state ini
    move: null, // jurus aktif (objek dari moves.js) atau null
    moveT: 0, // frame dalam jurus
    hasHit: false, // jurus ini sudah mengenai lawan
    blocking: false,
    crouching: false,
    onGround: true,
    roundsWon: 0,
    damageDealt: 0,
    walkPhase: 0, // untuk animasi langkah
  };
}

export function setState(f, state) {
  f.state = state;
  f.stateT = 0;
}

// Petarung selalu menghadap lawan saat di tanah dan tidak sedang kena hit / KO.
export function faceOpponent(f, other) {
  if (!f.onGround || f.state === 'hit' || f.state === 'ko' || f.state === 'down') return;
  f.facing = other.x >= f.x ? 1 : -1;
}

// Gerak jalan + lompat. Hanya saat state mengizinkan (idle / walk / block).
export function stepMovement(f, dir, wantJump) {
  const canMove = f.state === 'idle' || f.state === 'walk' || f.state === 'block';
  if (canMove && f.onGround) {
    if (dir !== 0) {
      f.x += dir * f.def.walkSpeed;
      if (f.state !== 'block') setState(f, 'walk');
      f.walkPhase += 0.35;
    } else if (f.state === 'walk') {
      setState(f, 'idle');
    }
    if (wantJump) {
      f.vy = f.def.jumpVelocity;
      f.onGround = false;
      setState(f, 'jump');
    }
  }
  // Gravitasi selalu berlaku saat di udara.
  if (!f.onGround) {
    f.vy += PHYSICS.gravity;
    f.y += f.vy;
    if (f.y >= VIEW.ground) {
      f.y = VIEW.ground;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') setState(f, 'idle');
    }
  }
  // Seruduk melesat ke depan selama startup jurus.
  if (f.state === 'attack' && f.move && f.move.lunge > 0 && f.moveT < f.move.startup) {
    f.x += f.facing * f.move.lunge;
  }
  // Batas arena.
  f.x = Math.max(VIEW.left, Math.min(VIEW.right, f.x));
}

// Dua tubuh tidak boleh saling tembus: dorong ke arah berlawanan.
export function resolveOverlap(a, b) {
  const minGap = (bodyWidth(a) + bodyWidth(b)) / 2 - 6;
  const dx = b.x - a.x;
  const overlap = minGap - Math.abs(dx);
  if (overlap > 0 && a.onGround && b.onGround) {
    const push = overlap / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(VIEW.left, a.x - dir * push);
    b.x = Math.min(VIEW.right, b.x + dir * push);
  }
}
