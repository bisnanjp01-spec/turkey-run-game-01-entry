// Obstacle spawning and collisions. Spawns are timed by distance, not by
// wall clock, so the run is fair at any frame rate. A spawn is never
// impossible: jump obstacles and slide obstacles never overlap, and the
// first 40m of every leg are clear so the player can find their feet.
import { OBSTACLES, TUNING } from './config.js';
import { pick, range } from './rng.js';

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.nextSpawnAt = 0; // distance (px of travel) of the next spawn
    this.travelled = 0;
  }

  reset() {
    this.items = [];
    this.travelled = 0;
    this.nextSpawnAt = 2600; // a calm opening stretch
  }

  // leg: the current leg object; legIndex: 0..4; speed: current px/s.
  update(dt, speed, leg, legIndex) {
    this.travelled += speed * dt;
    const gapMin = Math.max(210, TUNING.spawnGapMin - legIndex * 26);
    const gapMax = Math.max(330, TUNING.spawnGapMax - legIndex * 30);
    if (this.travelled >= this.nextSpawnAt) {
      this.spawn(leg, legIndex);
      this.nextSpawnAt = this.travelled + range(this.rng, gapMin, gapMax);
    }
    for (const o of this.items) o.x -= speed * dt;
    // The swinging knife's blade angle and the dog's hop are animated here.
    for (const o of this.items) {
      if (o.kind === 'knife') o.phase += dt * (2.6 + legIndex * 0.35);
      if (o.kind === 'dog') o.phase += dt * 9;
    }
    this.items = this.items.filter((o) => o.x + o.w > -140);
  }

  // Place one obstacle of a chosen kind at an exact x (shot staging).
  spawnAt(kind, x) {
    const def = OBSTACLES[kind];
    if (!def) return;
    this.items.push({
      kind, x, w: def.w, h: def.h, dodge: def.dodge,
      label: def.label, score: def.score,
      phase: this.rng() * Math.PI * 2, passed: false, hit: false,
    });
  }

  spawn(leg, legIndex) {
    const kind = pick(this.rng, leg.obstacles);
    const def = OBSTACLES[kind];
    const item = {
      kind,
      x: 1280 + 80,
      w: def.w,
      h: def.h,
      dodge: def.dodge,
      label: def.label,
      score: def.score,
      phase: this.rng() * Math.PI * 2,
      passed: false,
      hit: false,
    };
    // Occasionally pair a low fence with a puddle for a jump-then-slide beat.
    if ((kind === 'fence' || kind === 'pumpkin') && legIndex >= 1 && this.rng() < 0.3) {
      const second = {
        kind: 'puddle', x: 1280 + 80 + 240, w: OBSTACLES.puddle.w, h: OBSTACLES.puddle.h,
        dodge: 'slide', label: 'Gravy puddle', score: 40, phase: 0, passed: false, hit: false,
      };
      this.items.push(second);
    }
    this.items.push(item);
  }

  // Collision test against the turkey's body box. Returns the obstacle hit,
  // or null. Sliding turkeys are low; jumping turkeys are high.
  collide(turkey) {
    const tb = turkey.bodyBox();
    for (const o of this.items) {
      if (o.hit) continue;
      const ob = this.obstacleBox(o);
      if (tb.x < ob.x + ob.w && tb.x + tb.w > ob.x && tb.y < ob.y + ob.h && tb.y + tb.h > ob.y) {
        return o;
      }
    }
    return null;
  }

  obstacleBox(o) {
    if (o.kind === 'knife') {
      // The blade swings: its danger zone follows the swing angle.
      const swing = Math.sin(o.phase) * 52;
      return { x: o.x + 6, y: 596 - 150 + Math.max(0, swing * 0.4), w: o.w - 12, h: 150 - Math.max(0, swing * 0.4) };
    }
    if (o.kind === 'dog') {
      const hop = Math.abs(Math.sin(o.phase)) * 46;
      return { x: o.x + 8, y: 596 - o.h + 6 - hop, w: o.w - 16, h: o.h - 6 };
    }
    return { x: o.x + 4, y: 596 - o.h + 4, w: o.w - 8, h: o.h - 4 };
  }

  // Near-miss: the turkey cleared an obstacle by a whisker — it passed
  // while airborne just above a jump obstacle, or slid just under its top.
  // Checked on pass, from the turkey's real body box at that moment.
  checkPassed(turkey) {
    let nearMiss = false;
    let cleared = 0;
    const tb = turkey.bodyBox();
    const turkeyX = turkey.x + 30;
    for (const o of this.items) {
      if (!o.passed && o.x + o.w < turkeyX) {
        o.passed = true;
        cleared += o.score;
        if (!o.hit) {
          const top = 596 - o.h;
          const clearance = o.dodge === 'slide'
            ? top - (tb.y + tb.h) // sliding under the top edge
            : tb.y + tb.h - top; // feet just above the top edge
          if (clearance > -10 && clearance < 46) nearMiss = true;
        }
      }
    }
    return { nearMiss, cleared };
  }
}
