/**
 * Fixed-cap delta-time requestAnimationFrame game loop.
 */
export class GameLoop {
  /**
   * @param {(dt: number) => void} updateFn
   * @param {() => void} renderFn
   */
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.running = false;
    this._rafId = null;
    this._lastTime = 0;
    this.fps = 0;
    this._frameCount = 0;
    this._fpsTimer = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const rawDt = (now - this._lastTime) / 1000;
      this._lastTime = now;
      // Clamp dt to avoid large jumps when tab is backgrounded
      const dt = Math.min(rawDt, 0.1);

      this._frameCount += 1;
      this._fpsTimer += rawDt;
      if (this._fpsTimer >= 0.5) {
        this.fps = Math.round(this._frameCount / this._fpsTimer);
        this._frameCount = 0;
        this._fpsTimer = 0;
      }

      this.updateFn(dt);
      this.renderFn();

      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}
