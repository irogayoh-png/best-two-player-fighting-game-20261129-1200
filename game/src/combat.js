// combat.js — penyelesaian serangan: kapan jurus keluar, kapan kena,
// blokir (berdiri vs jongkok), hit-stop, dan K.O. Damage dan stun di sini;
// gambar percikan dan suara dipicu lewat `fx` yang disediakan game.js.
import { FEEL } from './config.js';
import { moveFor } from './moves.js';
import { bodyBox, bodyWidth, setState } from './physics.js';

// Matriks blokir — inilah yang membuat blokir bisa dibaca dan dipelajari:
// mid diblokir berdiri maupun jongkok; low hanya diblokir jongkok;
// high hanya diblokir berdiri.
export function blockBeats(moveHeight, defender) {
  if (!defender.blocking) return false;
  if (moveHeight === 'mid') return true;
  if (moveHeight === 'low') return defender.crouching;
  if (moveHeight === 'high') return !defender.crouching;
  return false;
}

// Coba keluarkan jurus. Berhasil hanya saat petarung bebas (idle/walk/block).
export function tryAttack(f, moveId) {
  if (!f.onGround) return false;
  if (f.state !== 'idle' && f.state !== 'walk' && f.state !== 'block') return false;
  f.move = moveFor(f.def, moveId);
  f.moveT = 0;
  f.hasHit = false;
  setState(f, 'attack');
  return true;
}

// Maju satu frame untuk jurus yang sedang berjalan; selesai -> idle.
export function stepAttack(f) {
  if (f.state !== 'attack' || !f.move) return;
  f.moveT += 1;
  if (f.moveT >= f.move.total) {
    f.move = null;
    setState(f, 'idle');
  }
}

// Apakah jurus sedang dalam frame aktif (bisa kena)?
export function attackIsActive(f) {
  if (f.state !== 'attack' || !f.move) return false;
  return f.moveT >= f.move.startup && f.moveT < f.move.startup + f.move.active;
}

// Kotak serang: dari dada ke arah hadap sejauh range jurus.
export function attackBox(f) {
  const m = f.move;
  const reach = m.range;
  const front = f.x + f.facing * (bodyWidth(f) / 2);
  const x = f.facing === 1 ? front : front - reach;
  const top = m.height === 'low' ? f.y - 55 : f.y - 150;
  const h = m.height === 'low' ? 55 : m.height === 'high' ? 80 : 110;
  return { x, y: top, w: reach, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Selesaikan satu frame serangan penyerang ke bertahan.
// Mengembalikan 'hit' | 'block' | 'miss' | null (bukan frame aktif / sudah kena).
export function resolveHit(attacker, defender, fx) {
  if (!attackIsActive(attacker) || attacker.hasHit) return null;
  if (!boxesOverlap(attackBox(attacker), bodyBox(defender))) return 'miss';
  attacker.hasHit = true;
  const m = attacker.move;
  if (blockBeats(m.height, defender)) {
    // Blokir berhasil: chip damage kecil, dorongan kecil, percikan biru.
    defender.hp = Math.max(0, defender.hp - FEEL.chipDamage);
    defender.x += attacker.facing * 6;
    fx.onBlock(defender, m);
    return 'block';
  }
  // Kena telak: damage, stun, knockback, hit-stop, percikan, guncang.
  defender.hp = Math.max(0, defender.hp - m.damage);
  attacker.damageDealt += m.damage;
  defender.vx = 0;
  defender.x += attacker.facing * m.knock;
  setState(defender, 'hit');
  defender.stateT = 0;
  defender.hitStun = m.stun;
  fx.onHit(attacker, defender, m);
  if (defender.hp <= 0) {
    setState(defender, 'ko');
    defender.stateT = 0;
    fx.onKo(defender);
  }
  return 'hit';
}

// Hitung mundur stun saat kena hit; selesai -> idle.
export function stepHitStun(f) {
  if (f.state !== 'hit') return;
  f.stateT += 1;
  if (f.stateT >= (f.hitStun ?? 10)) setState(f, 'idle');
}
