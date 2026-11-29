// main.js — boot TUMBUK SENJA: pasang input, buat game, jalankan loop.
// Query yang dikenal: ?shot=cover|clash|block|ko (frame beku untuk screenshot),
// ?ai=p2|both (autopilot), ?autotest=1 (tulis window.__fightResult saat menang).
import { Input } from './input.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
const input = new Input(canvas);
const game = new Game(canvas, input);

input.onFirstGesture = () => game.audio.ensure();

// Untuk playtest otomatis (CDP): baca window.__game dan window.__fightResult.
window.__game = game;

function loop() {
  game.update();
  game.draw();
  input.endFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
