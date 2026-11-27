// All sound is synthesized with WebAudio — no audio files, no network.
// One AudioContext, a handful of tiny synth voices: gobble, jump, pickup,
// alarm, thud, fanfare. M toggles mute.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.15, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(g); g.connect(this.master);
    src.start(t0);
  }

  gobble() {
    // GOB-ble-ble: three quick descending clucks.
    this.tone(420, 0.09, 'square', 0.16, 300);
    this.tone(340, 0.08, 'square', 0.14, 260, 0.1);
    this.tone(280, 0.12, 'square', 0.14, 200, 0.19);
  }

  jump() { this.noise(0.16, 0.1); this.tone(300, 0.16, 'sine', 0.1, 620); }
  land() { this.noise(0.07, 0.08); }
  pickup() { this.tone(880, 0.09, 'sine', 0.18, 1320); this.tone(1320, 0.12, 'sine', 0.12, 1760, 0.07); }
  powerup() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.16, null, i * 0.07)); }
  alarm() { this.tone(196, 0.22, 'sawtooth', 0.18, 147); this.tone(196, 0.22, 'sawtooth', 0.18, 147, 0.24); }
  thud() { this.tone(120, 0.2, 'sine', 0.3, 55); this.noise(0.12, 0.18); }
  slide() { this.noise(0.22, 0.08); }
  dash() { this.noise(0.25, 0.14); this.tone(500, 0.2, 'sawtooth', 0.08, 900); }
  hide() { this.tone(330, 0.3, 'triangle', 0.12, 220); }
  caught() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.18, f * 0.94, i * 0.22));
    this.noise(0.5, 0.12, 0.1);
  }
  legClear() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.16, null, i * 0.09)); }
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.18, null, i * 0.13));
  }
}
