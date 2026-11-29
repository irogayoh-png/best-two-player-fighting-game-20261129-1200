// game.js — mesin pertandingan TUMBUK SENJA: state machine menu -> ronde ->
// tanding selesai, timer, hit-stop, slow-mo K.O., dan preset screenshot.
// Satu-satunya file yang merangkai input, fisika, combat, AI, dan render.
import { VIEW, MATCH } from './config.js';
import { FIGHTERS } from './fighters.js';
import { moveFor } from './moves.js';
import { P1_KEYS, P2_KEYS } from './input.js';
import {
  createFighter, faceOpponent, stepMovement, resolveOverlap, bodyWidth, setState,
} from './physics.js';
import { tryAttack, stepAttack, resolveHit, stepHitStun } from './combat.js';
import { Particles } from './particles.js';
import { SoundFX } from './audio.js';
import { FighterAI } from './ai.js';
import { drawScene } from './render.js';

const params = new URLSearchParams(window.location.search);

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.particles = new Particles();
    this.audio = new SoundFX();
    this.ai1 = new FighterAI();
    this.ai2 = new FighterAI();
    this.time = 0;
    this.phase = 'menu'; // menu | intro | fight | roundEnd | matchEnd | paused
    this.phaseBeforePause = 'fight';
    this.round = 1;
    this.timerFrames = MATCH.timerSeconds * 60;
    this.introT = 0;
    this.roundEndT = 0;
    this.banner = null;
    this.bannerT = 0;
    this.hitStop = 0;
    this.slowmo = 0;
    this.shake = 0;
    this.koPending = null;
    this.matchWinner = null;
    this.winner = null;
    this.dispHp1 = 100;
    this.dispHp2 = 100;
    this.frozen = false; // mode preset screenshot: render saja, tanpa update
    this.autotest = params.get('autotest') === '1';
    this.aiMode = params.get('ai') ?? 'none'; // none | p2 | both
    this.resultReported = false;
    this.p1 = createFighter(FIGHTERS.bara, 1);
    this.p2 = createFighter(FIGHTERS.nila, 2);
    this.totalDamage1 = 0;
    this.totalDamage2 = 0;
    this.buttons = {
      start: { x: 490, y: 628, w: 300, h: 56 },
      rematch: { x: 490, y: 430, w: 300, h: 56 },
      mute: { x: 1224, y: 668, w: 44, h: 28 },
    };
    const shot = params.get('shot');
    if (shot) this.applyShot(shot);
  }

  timerSeconds() {
    return Math.max(0, Math.ceil(this.timerFrames / 60));
  }

  // ---------- alur pertandingan ----------
  startMatch() {
    this.p1 = createFighter(FIGHTERS.bara, 1);
    this.p2 = createFighter(FIGHTERS.nila, 2);
    this.totalDamage1 = 0;
    this.totalDamage2 = 0;
    this.round = 1;
    this.matchWinner = null;
    this.winner = null;
    this.koPending = null;
    this.resultReported = false;
    this.startRound();
  }

  startRound() {
    const w1 = this.p1.roundsWon;
    const w2 = this.p2.roundsWon;
    this.p1 = createFighter(FIGHTERS.bara, 1);
    this.p2 = createFighter(FIGHTERS.nila, 2);
    this.p1.roundsWon = w1;
    this.p2.roundsWon = w2;
    this.dispHp1 = 100;
    this.dispHp2 = 100;
    this.timerFrames = MATCH.timerSeconds * 60;
    this.hitStop = 0;
    this.slowmo = 0;
    this.koPending = null;
    this.phase = 'intro';
    this.introT = MATCH.roundIntroFrames;
    this.banner = { text: `RONDE ${this.round}`, sub: 'Siap...' };
    this.audio.bell();
  }

  endRound(winner) {
    // winner: fighter | null (seri).
    this.phase = 'roundEnd';
    this.roundEndT = MATCH.roundEndFrames;
    if (winner) {
      winner.roundsWon += 1;
      const ko = winner === this.p1 ? this.p2.hp <= 0 : this.p1.hp <= 0;
      this.banner = {
        text: ko ? 'K.O.!' : 'WAKTU HABIS!',
        sub: `${winner.def.name} menang ronde ${this.round}`,
      };
    } else {
      this.banner = { text: 'SERI!', sub: 'Ronde diulang' };
    }
    this.audio.bell();
  }

  finishRoundEnd() {
    // Seri di ronde terakhir: total damage yang menentukan.
    if (!this.banner || this.banner.text !== 'SERI!') {
      if (this.p1.roundsWon >= MATCH.roundsToWin || this.p2.roundsWon >= MATCH.roundsToWin) {
        this.endMatch(this.p1.roundsWon >= MATCH.roundsToWin ? this.p1 : this.p2);
        return;
      }
      this.round += 1;
      this.startRound();
      return;
    }
    if (this.round >= MATCH.maxRounds) {
      const w = this.totalDamage1 === this.totalDamage2 ? null
        : this.totalDamage1 > this.totalDamage2 ? this.p1 : this.p2;
      if (w) { this.endMatch(w); return; }
    }
    this.startRound(); // seri: ronde yang sama diulang
  }

  endMatch(winner) {
    this.phase = 'matchEnd';
    this.winner = winner;
    this.matchWinner = winner;
    setState(winner, 'win');
    const loser = winner === this.p1 ? this.p2 : this.p1;
    if (loser.hp <= 0) setState(loser, 'down');
    else setState(loser, 'idle');
    this.banner = null;
    if (this.autotest && !this.resultReported) {
      this.resultReported = true;
      window.__fightResult = {
        winner: winner.def.name,
        score: `${this.p1.roundsWon}-${this.p2.roundsWon}`,
        rounds: this.round,
        frames: this.time,
      };
      document.title = `RESULT ${winner.def.name} ${this.p1.roundsWon}-${this.p2.roundsWon}`;
    }
  }

  // ---------- kontrol ----------
  // Kembalikan {dir, jump, attack, away, down} untuk satu petarung.
  resolveControl(f, foe) {
    const aiControlled = this.aiMode === 'both' || (this.aiMode === 'p2' && f.side === 2);
    if (aiControlled) {
      const ai = f.side === 1 ? this.ai1 : this.ai2;
      const plan = ai.decide(f, foe, this.time);
      return {
        dir: plan.dir,
        jump: plan.jump,
        attack: plan.attack,
        away: plan.block && !plan.crouch,
        down: plan.crouch,
      };
    }
    const keys = f.side === 1 ? P1_KEYS : P2_KEYS;
    const awayKey = f.facing === 1 ? keys.left : keys.right;
    return {
      dir: this.input.moveDir(keys),
      jump: this.input.jumpPressed(keys),
      attack: this.input.attackPressed(keys),
      away: this.input.held(awayKey),
      down: this.input.held(keys.down),
    };
  }

  // ---------- efek (dipakai combat.js lewat fx) ----------
  fx() {
    return {
      onHit: (attacker, defender, move) => {
        const hx = defender.x - attacker.facing * 10;
        const hy = defender.y - 110;
        this.particles.burst(hx, hy, move.spark, move.damage >= 10 ? 20 : 12, move.damage >= 10 ? 7 : 5);
        this.particles.popup(hx, hy - 34, `-${move.damage}`, '#ffe066', move.damage >= 10 ? 30 : 24);
        this.particles.dust(defender.x, VIEW.ground, 4);
        this.audio.punch(move.damage >= 10);
        this.hitStop = move.hitStop;
        this.shake = Math.max(this.shake, move.shake);
      },
      onBlock: (defender, move) => {
        const hx = defender.x - (defender.facing * bodyWidth(defender)) / 2;
        this.particles.blockSpark(hx, defender.y - 100, defender.facing);
        this.particles.popup(defender.x, defender.y - 190, 'BLOCK', '#7fd4ff', 24);
        this.audio.blockClink();
        this.hitStop = Math.max(this.hitStop, 2);
        this.shake = Math.max(this.shake, 2);
      },
      onKo: (defender) => {
        this.particles.koBurst(defender.x, defender.y);
        this.audio.koBoom();
        this.slowmo = MATCH.koSlowFrames;
        this.shake = 10;
        this.koPending = defender === this.p1 ? this.p2 : this.p1;
      },
    };
  }

  // ---------- update ----------
  update() {
    this.time += 1;
    if (this.frozen) return; // preset screenshot: diam di frame itu

    // Tombol global.
    if (this.input.wasPressed('KeyM')) this.audio.muted = !this.audio.muted;
    for (const c of this.input.clicks) {
      const b = this.buttons.mute;
      if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) {
        this.audio.muted = !this.audio.muted;
      }
    }
    if (this.input.wasPressed('KeyP') && ['fight', 'intro', 'paused'].includes(this.phase)) {
      if (this.phase === 'paused') this.phase = this.phaseBeforePause;
      else { this.phaseBeforePause = this.phase; this.phase = 'paused'; }
    }

    if (this.phase === 'menu') {
      // Playtest otomatis (?autotest=1): mulai sendiri tanpa Enter/klik.
      if (this.autotest) { this.startMatch(); return; }
      if (this.input.wasPressed('Enter')) { this.startMatch(); return; }
      for (const c of this.input.clicks) {
        const b = this.buttons.start;
        if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) { this.startMatch(); return; }
      }
      return;
    }
    if (this.phase === 'paused') return;

    if (this.phase === 'intro') {
      this.introT -= 1;
      if (this.introT <= 0) {
        this.phase = 'fight';
        this.banner = { text: 'FIGHT!', sub: '' };
        this.bannerT = 30;
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      this.roundEndT -= 1;
      this.particles.update();
      if (this.roundEndT <= 0) this.finishRoundEnd();
      return;
    }

    if (this.phase === 'matchEnd') {
      if (this.input.wasPressed('KeyR')) { this.startMatch(); return; }
      for (const c of this.input.clicks) {
        const b = this.buttons.rematch;
        if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) { this.startMatch(); return; }
      }
      this.particles.update();
      return;
    }

    // ----- fase fight -----
    if (this.bannerT > 0) {
      this.bannerT -= 1;
      if (this.bannerT === 0) this.banner = null;
    }
    if (this.hitStop > 0) {
      this.hitStop -= 1;
      this.particles.update();
      this._decay();
      return;
    }
    if (this.koPending) {
      // K.O. sudah terjadi: tunggu slow-mo selesai, lalu tutup ronde.
      if (this.slowmo > 0) {
        this.slowmo -= 1;
        this.particles.update();
        this._decay();
        if (this.slowmo === 0) {
          const w = this.koPending;
          this.koPending = null;
          this.endRound(w);
        }
        return;
      }
    }
    if (this.slowmo > 0) this.slowmo -= 1;

    this.timerFrames -= 1;
    if (this.timerFrames <= 0) {
      const w = this.p1.hp === this.p2.hp ? null : this.p1.hp > this.p2.hp ? this.p1 : this.p2;
      this.endRound(w);
      return;
    }

    const fx = this.fx();
    const fighters = [this.p1, this.p2];
    const controls = fighters.map((f, i) => this.resolveControl(f, fighters[1 - i]));

    for (let i = 0; i < 2; i++) {
      const f = fighters[i];
      const foe = fighters[1 - i];
      const c = controls[i];
      if (f.state === 'hit' || f.state === 'ko' || f.state === 'down') continue;
      // Blokir: tahan bawah selalu; tahan mundur hanya saat lawan dekat / menyerang.
      const near = Math.abs(foe.x - f.x) < 230 || foe.state === 'attack';
      const wantBlock = f.onGround && (c.down || (c.away && near));
      if (wantBlock && (f.state === 'idle' || f.state === 'walk' || f.state === 'block')) {
        if (f.state !== 'block') setState(f, 'block');
        f.blocking = true;
        f.crouching = c.down;
      } else {
        if (f.state === 'block') setState(f, 'idle');
        f.blocking = false;
        f.crouching = false;
      }
      const walkDir = f.blocking ? 0 : c.dir;
      stepMovement(f, walkDir, c.jump && !f.blocking);
      if (c.attack && !f.blocking) {
        if (tryAttack(f, c.attack)) this.audio.whoosh();
      }
    }

    faceOpponent(this.p1, this.p2);
    faceOpponent(this.p2, this.p1);
    resolveOverlap(this.p1, this.p2);

    for (const f of fighters) stepAttack(f);
    resolveHit(this.p1, this.p2, fx);
    resolveHit(this.p2, this.p1, fx);
    for (const f of fighters) stepHitStun(f);
    for (const f of fighters) f.stateT += 1;

    this.totalDamage1 = this.p1.damageDealt;
    this.totalDamage2 = this.p2.damageDealt;
    this.particles.update();
    this._decay();
  }

  _decay() {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6);
    if (this.dispHp1 > this.p1.hp) this.dispHp1 = Math.max(this.p1.hp, this.dispHp1 - 0.6);
    if (this.dispHp2 > this.p2.hp) this.dispHp2 = Math.max(this.p2.hp, this.dispHp2 - 0.6);
  }

  draw() {
    drawScene(this.ctx, this);
  }

  // ---------- preset screenshot: frame beku dari kode game sendiri ----------
  applyShot(name) {
    this.frozen = true;
    this.particles = new Particles();
    const setPose = (f, x, hp, state, moveId, moveT) => {
      f.x = x;
      f.hp = hp;
      setState(f, state);
      if (moveId) {
        f.move = moveFor(f.def, moveId);
        f.moveT = moveT;
        f.hasHit = false;
      }
    };
    if (name === 'cover') {
      // Pukulan berat BARA mendarat, percikan besar, HP 72 vs 64, timer 47.
      this.phase = 'fight';
      this.round = 1;
      this.timerFrames = 47 * 60;
      this.dispHp1 = 72; this.dispHp2 = 64;
      setPose(this.p1, 560, 72, 'attack', 'heavy', 11);
      setPose(this.p2, 720, 64, 'hit', null, 0);
      this.p2.hitStun = 17;
      this.particles.burst(700, 490, '#ffb03a', 22, 7);
      this.particles.popup(700, 440, '-11', '#ffe066', 30);
      this.banner = null;
    } else if (name === 'clash') {
      // Jab lawan jab di jarak dekat.
      this.phase = 'fight';
      this.round = 1;
      this.timerFrames = 52 * 60;
      this.dispHp1 = 88; this.dispHp2 = 91;
      setPose(this.p1, 590, 88, 'attack', 'jab', 4);
      setPose(this.p2, 690, 91, 'attack', 'jab', 4);
      this.p2.facing = -1;
      this.particles.burst(640, 500, '#ffe066', 16, 6);
      this.banner = null;
    } else if (name === 'block') {
      // NILA memblokir pukulan berat BARA: percikan biru + tulisan BLOCK.
      this.phase = 'fight';
      this.round = 1;
      this.timerFrames = 38 * 60;
      this.dispHp1 = 95; this.dispHp2 = 100;
      setPose(this.p1, 560, 95, 'attack', 'heavy', 11);
      setPose(this.p2, 720, 100, 'block', null, 0);
      this.p2.blocking = true;
      this.p2.facing = -1;
      this.particles.blockSpark(690, 490, -1);
      this.particles.popup(720, 420, 'BLOCK', '#7fd4ff', 26);
      this.banner = null;
    } else if (name === 'ko') {
      // K.O. ronde 2: NILA terbaring, BARA menang.
      this.phase = 'roundEnd';
      this.round = 2;
      this.timerFrames = 12 * 60;
      this.p1.roundsWon = 1;
      this.p2.roundsWon = 1;
      this.dispHp1 = 41; this.dispHp2 = 0;
      setPose(this.p1, 540, 41, 'win', null, 0);
      setPose(this.p2, 780, 0, 'down', null, 0);
      this.particles.koBurst(780, VIEW.ground);
      this.banner = { text: 'K.O.!', sub: 'BARA menang ronde 2' };
    }
    this.p1.facing = 1;
    if (name !== 'clash' && name !== 'block') this.p2.facing = -1;
  }
}
