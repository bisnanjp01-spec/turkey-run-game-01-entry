// Boot: wire the canvas, the game and the animation loop. Exposes the game
// on window.__game for playtests, and window.__ready once the first frame
// (or the staged screenshot state) is drawn.
import { Game } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const game = new Game(canvas, { seed: Number.isFinite(seedParam) ? seedParam : undefined });

window.__game = game;
window.__errors = [];
window.addEventListener('error', (e) => window.__errors.push(String(e.message || e.error)));

const shot = params.get('shot');
if (shot) {
  applyShot(game, shot);
  game.render();
  window.__ready = true;
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = (now - last) / 1000;
    last = now;
    game.update(dt);
    game.render();
    if (!window.__ready) window.__ready = true;
    requestAnimationFrame(loop);
  };
  game.render();
  window.__ready = true;
  requestAnimationFrame(loop);
}
