// Farmer Bram's pursuit AI. He is not a timer — he is a hunter with moods.
// States: CHASE (steady gain), HUNT (surging after you stumble), SEARCH
// (confused by a decoy or a haystack hide), SPRINT (desperate burst when the
// gap is small), GIVEUP (the last metres of the woods, he stops and shakes
// his fist). Each leg makes him a little faster and a little less patient.
export const FARMER_STATES = ['CHASE', 'HUNT', 'SEARCH', 'SPRINT', 'GIVEUP'];

export class Farmer {
  constructor() {
    this.reset(0);
  }

  reset(legIndex) {
    this.state = 'CHASE';
    this.stateTime = 0;
    this.legIndex = legIndex;
    // Aggression grows per leg: base gain, hunt length and sprint threshold.
    this.aggression = 1 + legIndex * 0.22;
    this.huntTime = 4 + legIndex * 0.8;
    this.sprintBelow = 24 + legIndex * 2;
    this.taunt = '';
    this.tauntTime = 0;
  }

  setLeg(legIndex) {
    this.legIndex = legIndex;
    this.aggression = 1 + legIndex * 0.22;
    this.huntTime = 4 + legIndex * 0.8;
    this.sprintBelow = 24 + legIndex * 2;
  }

  // Called when the turkey stumbles: Bram smells weakness and hunts.
  onStumble() {
    if (this.state !== 'GIVEUP') {
      this.state = 'HUNT';
      this.stateTime = 0;
      this.say('Gotcha now, dinner!');
    }
  }

  // Called when a decoy or a hide confuses him.
  onConfused(kind) {
    if (this.state === 'GIVEUP') return;
    this.state = 'SEARCH';
    this.stateTime = 0;
    this.say(kind === 'decoy' ? 'Two turkeys?! Which one...' : 'Where did it go?!');
  }

  say(text) {
    this.taunt = text;
    this.tauntTime = 2.4;
  }

  // Returns the gap change per second for the current state. Negative means
  // Bram closes in; positive means Giblet pulls away.
  update(dt, gap, distanceM, hiding, decoyActive) {
    this.stateTime += dt;
    if (this.tauntTime > 0) this.tauntTime -= dt;

    if (distanceM >= 2850 && this.state !== 'GIVEUP') {
      this.state = 'GIVEUP';
      this.stateTime = 0;
      this.say('Come back here! ...Fine. You win this time.');
    }

    let drift = 0;
    switch (this.state) {
      case 'CHASE':
        drift = -0.55 * this.aggression;
        if (gap < this.sprintBelow) { this.state = 'SPRINT'; this.stateTime = 0; this.say('Almost got you!'); }
        break;
      case 'HUNT':
        drift = -2.6 * this.aggression;
        if (this.stateTime > this.huntTime) { this.state = 'CHASE'; this.stateTime = 0; }
        break;
      case 'SEARCH':
        drift = hiding || decoyActive ? 3.2 : 0.6;
        if (this.stateTime > 3.0) { this.state = 'CHASE'; this.stateTime = 0; this.say('There you are!'); }
        break;
      case 'SPRINT':
        drift = -3.4 * this.aggression;
        if (gap > this.sprintBelow + 14) { this.state = 'CHASE'; this.stateTime = 0; }
        break;
      case 'GIVEUP':
        drift = 6.0;
        break;
    }
    return drift;
  }

  // How far behind the turkey Bram appears on screen (px), from the gap.
  screenOffset(gap) {
    // gap 100 -> far behind (off-screen left-ish), gap 0 -> on top of turkey.
    return 210 - gap * 1.9;
  }
}
