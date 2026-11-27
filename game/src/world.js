// The world: legs, distance, speed and the scrolling scenery. The turkey
// runs in place at x=300 while the farm scrolls past; distance is measured
// in metres (22 px = 1 m) and the leg changes every 600 m with a banner.
import { LEGS, LEG_LENGTH_M, TOTAL_DISTANCE_M, TUNING } from './config.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.distanceM = 0;
    this.legIndex = 0;
    this.scrollX = 0;
    this.banner = '';
    this.bannerTime = 0;
    this.legClearShown = false;
  }

  get leg() { return LEGS[this.legIndex]; }

  get speed() {
    const legBonus = this.legIndex * TUNING.speedPerLeg;
    const withinLeg = (this.distanceM % LEG_LENGTH_M) * TUNING.speedPerMetre;
    return TUNING.baseSpeed + legBonus + withinLeg;
  }

  update(dt, dashing) {
    const pxPerM = 22;
    const step = this.speed * (dashing ? 1.5 : 1) * dt;
    this.distanceM += step / pxPerM;
    this.scrollX += step;
    if (this.bannerTime > 0) this.bannerTime -= dt;
    const nextLeg = Math.min(4, Math.floor(this.distanceM / LEG_LENGTH_M));
    if (nextLeg !== this.legIndex) {
      this.legIndex = nextLeg;
      this.banner = LEGS[nextLeg].name + ' — ' + LEGS[nextLeg].hint;
      this.bannerTime = 3.2;
      this.legClearShown = false;
      return 'leg';
    }
    return null;
  }

  get finished() { return this.distanceM >= TOTAL_DISTANCE_M; }

  get progress() { return Math.min(1, this.distanceM / TOTAL_DISTANCE_M); }

  // Scenery strips: deterministic pseudo-random placement from scrollX so
  // the farm looks endless without storing a level.
  scenery(layer, spacing, seedSalt) {
    const out = [];
    const start = Math.floor((this.scrollX * layer) / spacing) - 1;
    for (let i = start; i < start + 8; i++) {
      const h = Math.abs(Math.sin(i * 12.9898 + seedSalt * 78.233) * 43758.5453) % 1;
      out.push({ x: i * spacing - this.scrollX * layer, variant: h });
    }
    return out;
  }
}
