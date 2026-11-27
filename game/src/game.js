// Pardon Run — the game itself: state machine, turkey physics, scoring,
// lives, combo, power-up effects and the farmer-gap duel. The renderer draws
// what this class decides; the input queues what it should do next.
import { CANVAS_W, GROUND_Y, LEG_LENGTH_M, TOTAL_DISTANCE_M, TUNING, POWERUPS } from './config.js';
import { mulberry32 } from './rng.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import { PowerupField } from './powerups.js';
import { World } from './world.js';
import { Renderer } from './render.js';

const HIGH_SCORE_KEY = 'pardon-run-highscore';

export class Game {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.renderer = new Renderer(this.ctx);
    this.sound = new SoundBank();
    this.input = new Input(canvas);
    this.input.onFirstGesture = () => this.sound.ensure();
    this.seed = opts.seed ?? (Date.now() % 2147483647);
    this.rng = mulberry32(this.seed);
    this.world = new World(this.rng);
    this.farmer = new Farmer();
    this.obstacles = new ObstacleField(this.rng);
    this.powerups = new PowerupField(this.rng);
    this.highScore = 0;
    try { this.highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0) || 0; } catch { this.highScore = 0; }
    this.state = 'title';
    this.runClock = 0;
    this.reset();
    this._saveHigh = () => {
      try { localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore)); } catch { /* private mode */ }
    };
  }

  reset() {
    this.world.reset();
    this.farmer.reset(0);
    this.obstacles.reset();
    this.powerups.reset();
    this.turkey = {
      x: 300, y: GROUND_Y, vy: 0, jumps: 0,
      sliding: false, slideTime: 0,
      dashing: false, dashTime: 0,
      hiding: false, hideTime: 0,
      shield: false, sauceTime: 0,
      stamina: 100, runPhase: 0,
    };
    // The collision box lives on the turkey so the obstacle and power-up
    // fields can test it without importing the game.
    this.turkey.bodyBox = () => this.bodyBoxFor(this.turkey);
    this.score = 0;
    this.hearts = TUNING.maxHearts;
    this.gap = TUNING.farmerStartGap;
    this.combo = 0;
    this.corn = 0;
    this.nearMisses = 0;
    this.legsCleared = 0;
    this.hideCharges = 0;
    this.toast = '';
    this.toastTime = 0;
    this.lastDistanceM = 0;
    this.state = 'title';
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.sound.ensure();
    this.sound.gobble();
    this.toast = 'RUN, GIBLET, RUN!';
    this.toastTime = 2.2;
  }

  restart() { this.start(); }

  // Shot-mode helpers (used by shots.js, never by normal play).
  teleportToLeg(legIndex, extraM) {
    this.world.distanceM = legIndex * LEG_LENGTH_M + extraM;
    this.world.legIndex = legIndex;
    this.world.scrollX = this.world.distanceM * 22;
    this.farmer.setLeg(legIndex);
    this.obstacles.reset();
    this.powerups.reset();
    this.obstacles.travelled = this.world.distanceM * 22;
    this.obstacles.nextSpawnAt = this.obstacles.travelled + 400;
    this.lastDistanceM = this.world.distanceM;
  }

  placeObstacle(kind, x) {
    // Spawn through the field so the item is fully formed.
    this.obstacles.spawnAt(kind, x);
  }

  handleAction(action) {
    if (action === 'mute') {
      this.sound.ensure();
      this.sound.toggleMute();
      return;
    }
    if (this.state === 'title') {
      if (action === 'jump' || action === 'confirm' || action === 'slide') this.start();
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (action === 'jump' || action === 'confirm' || action === 'restart' || action === 'slide') this.restart();
      return;
    }
    if (action === 'pause') {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
      return;
    }
    if (this.state !== 'playing') return;
    const t = this.turkey;
    if (action === 'jump') {
      if (t.hiding) return;
      if (t.y >= GROUND_Y - 0.5 || t.jumps === 0) {
        t.vy = TUNING.jumpVelocity;
        t.jumps = 1;
        t.sliding = false;
        this.sound.jump();
      } else if (t.jumps === 1) {
        t.vy = TUNING.doubleJumpVelocity;
        t.jumps = 2;
        this.sound.jump();
      }
    } else if (action === 'slide') {
      if (t.hiding || t.y < GROUND_Y - 0.5) return;
      t.sliding = true;
      t.slideTime = TUNING.slideTime;
      this.sound.slide();
    } else if (action === 'dash') {
      if (t.hiding || t.dashing || t.stamina < TUNING.dashStaminaCost) return;
      t.dashing = true;
      t.dashTime = TUNING.dashTime;
      t.stamina -= TUNING.dashStaminaCost;
      this.sound.dash();
    } else if (action === 'hide') {
      if (t.hiding || this.hideCharges <= 0 || t.y < GROUND_Y - 0.5) return;
      this.hideCharges -= 1;
      t.hiding = true;
      t.hideTime = TUNING.hideTime;
      this.farmer.onConfused('haystack');
      this.gap = Math.min(100, this.gap + POWERUPS.haystack.gap);
      this.score += POWERUPS.haystack.points;
      this.sound.hide();
      this.toast = 'HIDDEN! The farmer lost your trail.';
      this.toastTime = 2.0;
    }
  }

  update(dt) {
    dt = Math.min(dt, 0.033);
    const actions = this.input.drain();
    for (const a of actions) this.handleAction(a);
    if (this.state !== 'playing') return;
    this.runClock += dt;
    const t = this.turkey;

    // Timers.
    if (t.slideTime > 0) { t.slideTime -= dt; if (t.slideTime <= 0) t.sliding = false; }
    if (t.dashTime > 0) { t.dashTime -= dt; if (t.dashTime <= 0) t.dashing = false; }
    if (t.sauceTime > 0) t.sauceTime -= dt;
    if (this.toastTime > 0) this.toastTime -= dt;
    t.stamina = Math.min(100, t.stamina + TUNING.staminaRegen * dt);

    // Hiding freezes the world: the farmer searches, Giblet waits.
    if (t.hiding) {
      t.hideTime -= dt;
      const drift = this.farmer.update(dt, this.gap, this.world.distanceM, true, false);
      this.gap = Math.max(0, Math.min(100, this.gap + drift * dt));
      if (t.hideTime <= 0) {
        t.hiding = false;
        this.toast = 'Back on the run!';
        this.toastTime = 1.4;
      }
      return;
    }

    // Vertical physics.
    if (t.y < GROUND_Y || t.vy < 0) {
      t.vy += 2600 * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        if (t.vy > 500) this.sound.land();
        t.y = GROUND_Y;
        t.vy = 0;
        t.jumps = 0;
      }
    }
    t.runPhase += dt * (t.y < GROUND_Y ? 6 : 13);

    // World scroll, legs and distance score.
    const legEvent = this.world.update(dt, t.dashing);
    if (legEvent === 'leg') {
      this.legsCleared += 1;
      this.score += TUNING.legBonus;
      this.farmer.setLeg(this.world.legIndex);
      this.sound.legClear();
      if (this.world.legIndex >= 4) this.farmer.say('No more farm to hide in!');
    }
    const distDelta = this.world.distanceM - this.lastDistanceM;
    if (distDelta > 0) this.score += distDelta * TUNING.distanceScorePerM;
    this.lastDistanceM = this.world.distanceM;

    // Spawns and movement.
    this.obstacles.update(dt, this.world.speed * (t.dashing ? 1.5 : 1), this.world.leg, this.world.legIndex);
    this.powerups.update(dt, this.world.speed * (t.dashing ? 1.5 : 1), this.world.leg);

    // Power-up pickup.
    const got = this.powerups.collect(this.turkey);
    if (got) this.applyPowerup(got);

    // Obstacle pass: cleared + near-miss.
    const passed = this.obstacles.checkPassed(this.turkey);
    if (passed.cleared > 0) this.score += passed.cleared;
    if (passed.nearMiss) {
      this.combo += 1;
      this.nearMisses += 1;
      const bonus = TUNING.nearMissScore + 10 * Math.min(this.combo, 8);
      this.score += bonus;
      this.gap = Math.min(100, this.gap + TUNING.nearMissGain);
      this.toast = 'NEAR MISS! +' + bonus;
      this.toastTime = 1.1;
      this.sound.pickup();
    }

    // Collisions.
    const hit = this.obstacles.collide(this.turkey);
    if (hit && !t.dashing) {
      if (t.sauceTime > 0) {
        // Hot sauce smashes straight through.
        hit.hit = true;
        this.obstacles.items = this.obstacles.items.filter((o) => o !== hit);
        this.score += 25;
        this.sound.thud();
      } else if (t.shield) {
        hit.hit = true;
        t.shield = false;
        this.combo = 0;
        this.gap = Math.max(0, this.gap - 6);
        this.toast = 'Feather shield saved you!';
        this.toastTime = 1.6;
        this.sound.thud();
      } else {
        hit.hit = true;
        this.hearts -= 1;
        this.combo = 0;
        this.gap = Math.max(0, this.gap - TUNING.farmerHitLoss);
        this.farmer.onStumble();
        this.sound.thud();
        if (this.hearts <= 0) return this.endCaught('Three strikes — the oven was already warm.');
      }
    }

    // The farmer's mood moves the gap every frame.
    const drift = this.farmer.update(dt, this.gap, this.world.distanceM, false, false);
    this.gap = Math.max(0, Math.min(100, this.gap + drift * dt));
    if (this.gap <= 0) return this.endCaught('He closed the gap. Dinner is served...');

    if (this.world.finished) return this.endEscaped();
  }

  applyPowerup(kind) {
    const t = this.turkey;
    const def = POWERUPS[kind];
    if (kind === 'corn') {
      this.corn += 1;
      this.score += def.points;
      this.gap = Math.min(100, this.gap + def.gap);
      this.combo += 1;
      this.sound.pickup();
    } else if (kind === 'feather') {
      t.shield = true;
      this.score += def.points;
      this.toast = 'FEATHER SHIELD — one hit blocked!';
      this.toastTime = 1.8;
      this.sound.powerup();
    } else if (kind === 'sauce') {
      t.sauceTime = TUNING.sauceTime;
      this.score += def.points;
      this.gap = Math.min(100, this.gap + def.gap);
      this.toast = 'HOT SAUCE! Smash through anything!';
      this.toastTime = 1.8;
      this.sound.powerup();
    } else if (kind === 'decoy') {
      this.score += def.points;
      this.gap = Math.min(100, this.gap + def.gap);
      this.farmer.onConfused('decoy');
      this.toast = 'DECOY TURKEY! He chased the wrong bird!';
      this.toastTime = 2.0;
      this.sound.powerup();
    } else if (kind === 'haystack') {
      this.hideCharges = Math.min(2, this.hideCharges + 1);
      this.score += def.points;
      this.toast = 'HAYSTACK READY — press H to hide!';
      this.toastTime = 2.0;
      this.sound.powerup();
    }
  }

  endCaught(reason) {
    this.state = 'caught';
    this.caughtReason = reason;
    this.toastTime = 0;
    this.sound.caught();
    this.finishRun();
  }

  endEscaped() {
    this.state = 'escaped';
    this.toastTime = 0;
    this.sound.win();
    this.finishRun();
  }

  finishRun() {
    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
      this._saveHigh();
    }
    this.score = Math.floor(this.score);
  }

  render() {
    this.renderer.draw(this);
  }

  // The turkey's collision box: low while sliding, full height otherwise.
  bodyBoxFor(t) {
    if (t.sliding) return { x: t.x, y: GROUND_Y - 44, w: 76, h: 44 };
    return { x: t.x, y: t.y - 96, w: 64, h: 96 };
  }
}
