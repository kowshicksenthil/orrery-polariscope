/**
 * Handles keyboard and mouse input for player movement, polariscope rotation, pause, and restart.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.wheelDelta = 0;
    this.dragDeltaX = 0;
    this._isDragging = false;
    this._lastPointerX = 0;

    this._onKeyDown = (e) => {
      this.keys.add(e.code);
    };
    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };
    this._onWheel = (e) => {
      this.wheelDelta += e.deltaY;
    };
    this._onPointerDown = (e) => {
      this._isDragging = true;
      this._lastPointerX = e.clientX;
    };
    this._onPointerMove = (e) => {
      if (!this._isDragging) return;
      this.dragDeltaX += e.clientX - this._lastPointerX;
      this._lastPointerX = e.clientX;
    };
    this._onPointerUp = () => {
      this._isDragging = false;
    };
    this._onBlur = () => {
      this.keys.clear();
      this._isDragging = false;
      this.wheelDelta = 0;
      this.dragDeltaX = 0;
    };
    this._onVisibilityChange = () => {
      if (document.hidden) this._onBlur();
    };

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    canvas.addEventListener("wheel", this._onWheel, { passive: true });
    canvas.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
    window.addEventListener("pointerup", this._onPointerUp);
    window.addEventListener("pointercancel", this._onBlur);
  }

  isDown(code) {
    return this.keys.has(code);
  }

  consumeWheelDelta() {
    const d = this.wheelDelta;
    this.wheelDelta = 0;
    return d;
  }

  consumeDragDeltaX() {
    const d = this.dragDeltaX;
    this.dragDeltaX = 0;
    return d;
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    document.removeEventListener("visibilitychange", this._onVisibilityChange);
    this.canvas.removeEventListener("wheel", this._onWheel);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("pointerup", this._onPointerUp);
    window.removeEventListener("pointercancel", this._onBlur);
  }
}
