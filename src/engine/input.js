export class Input {
  constructor(target = window) {
    this.keys = new Set();
    this.justPressed = new Set();
    this._locked = false;

    target.addEventListener('keydown', (e) => {
      if (this._locked) return;
      const key = this._normalize(e.key);
      if (!this.keys.has(key)) this.justPressed.add(key);
      this.keys.add(key);

      // Prevent page scrolling for game keys
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Tab'].includes(e.key) ||
          ['w','a','s','d','e','j','W','A','S','D','E','J'].includes(e.key)) {
        e.preventDefault();
      }
    });

    target.addEventListener('keyup', (e) => {
      this.keys.delete(this._normalize(e.key));
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.justPressed.clear();
    });
  }

  _normalize(key) {
    if (key === ' ') return 'Space';
    if (key.length === 1) return key.toLowerCase();
    return key;
  }

  isDown(...keys) {
    return keys.some(k => this.keys.has(this._normalize(k)));
  }

  wasPressed(...keys) {
    return keys.some(k => this.justPressed.has(this._normalize(k)));
  }

  consume(...keys) {
    for (const k of keys) this.justPressed.delete(this._normalize(k));
  }

  endFrame() {
    this.justPressed.clear();
  }

  lock(v) { this._locked = v; if (v) { this.keys.clear(); this.justPressed.clear(); } }
}
