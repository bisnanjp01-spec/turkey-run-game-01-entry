// Power-ups: golden corn, feather shield, hot sauce, decoy turkey and the
// haystack hide. They drift in on their own slow timer, float mid-air in
// arcs the player jumps for, and apply their effect through the game.
import { POWERUPS, TUNING } from './config.js';
import { pick, range } from './rng.js';

export class PowerupField {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.travelled = 0;
    this.nextSpawnAt = 1500;
  }

  reset() {
    this.items = [];
    this.travelled = 0;
    this.nextSpawnAt = 1500;
  }

  update(dt, speed, leg) {
    this.travelled += speed * dt;
    if (this.travelled >= this.nextSpawnAt) {
      this.spawn(leg);
      this.nextSpawnAt = this.travelled + range(this.rng, 2600, 5200);
    }
    for (const p of this.items) {
      p.x -= speed * dt;
      p.bob += dt * 3;
    }
    this.items = this.items.filter((p) => p.x > -80 && !p.taken);
  }

  spawn(leg) {
    const kind = pick(this.rng, leg.powerups);
    const def = POWERUPS[kind];
    this.items.push({
      kind,
      label: def.label,
      x: 1280 + 60,
      // Corn floats low, shields and sauce float at jump height, decoys sit
      // on the ground where the farmer can see them.
      y: kind === 'corn' ? 596 - 150 - this.rng() * 90
        : kind === 'haystack' ? 596 - 70
        : kind === 'decoy' ? 596 - 84
        : 596 - 210 - this.rng() * 60,
      bob: this.rng() * Math.PI * 2,
      taken: false,
    });
  }

  collect(turkey) {
    const tb = turkey.bodyBox();
    for (const p of this.items) {
      if (p.taken) continue;
      const dx = p.x + 26 - (tb.x + tb.w / 2);
      const dy = p.y + 26 - (tb.y + tb.h / 2);
      if (Math.abs(dx) < 56 && Math.abs(dy) < 64) {
        p.taken = true;
        return p.kind;
      }
    }
    return null;
  }
}

export { POWERUPS, TUNING };
