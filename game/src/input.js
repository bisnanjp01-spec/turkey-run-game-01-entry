// Keyboard + mouse input. Actions are queued per frame so a press is never
// lost between frames: jump, slide, dash, hide, pause, restart, mute.
// Mouse: left click jumps, right click (or holding) slides, double-click
// dashes. On-screen buttons call the same queue.
export class Input {
  constructor(canvas) {
    this.queue = [];
    this.held = new Set();
    this.onFirstGesture = null;
    this._onKeyDown = (e) => {
      if (e.repeat) return;
      const k = e.key;
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
      this._gesture();
      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') this.queue.push('jump');
      else if (k === 'ArrowDown' || k === 's' || k === 'S') this.queue.push('slide');
      else if (k === 'Shift' || k === 'x' || k === 'X') this.queue.push('dash');
      else if (k === 'h' || k === 'H') this.queue.push('hide');
      else if (k === 'p' || k === 'P' || k === 'Escape') this.queue.push('pause');
      else if (k === 'Enter') this.queue.push('confirm');
      else if (k === 'r' || k === 'R') this.queue.push('restart');
      else if (k === 'm' || k === 'M') this.queue.push('mute');
      this.held.add(k.toLowerCase());
    };
    this._onKeyUp = (e) => this.held.delete(e.key.toLowerCase());
    this._onMouseDown = (e) => {
      this._gesture();
      if (e.button === 2) { this.queue.push('slide'); return; }
      // Clicking the lower third slides; anywhere else jumps.
      const rect = canvas.getBoundingClientRect();
      const y = (e.clientY - rect.top) / rect.height;
      if (y > 0.72) this.queue.push('slide');
      else this.queue.push('jump');
    };
    this._onDblClick = (e) => { e.preventDefault(); this.queue.push('dash'); };
    this._onContext = (e) => e.preventDefault();
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousedown', this._onMouseDown);
    canvas.addEventListener('dblclick', this._onDblClick);
    canvas.addEventListener('contextmenu', this._onContext);
  }

  _gesture() {
    if (this.onFirstGesture) { const f = this.onFirstGesture; this.onFirstGesture = null; f(); }
  }

  drain() {
    const actions = this.queue;
    this.queue = [];
    return actions;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
