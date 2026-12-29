/**
 * Core game controller for G1101 Orrery Polariscope.
 */
export class Game {
  /**
   * @param {import("../engine/CanvasManager.js").CanvasManager} canvasManager
   * @param {import("../engine/AssetLoader.js").AssetLoader} assets
   */
  constructor(canvasManager, assets) {
    this.canvasManager = canvasManager;
    this.assets = assets;
    this.elapsed = 0;
    this.mode = "menu"; // "menu" | "playing"
    this.settings = {
      sfx: true,
      music: true,
      showFps: false
    };
    this.fps = 0;

    this.planets = [
      { radiusFactor: 0.42, speed: 0.22, size: 6, color: "#e6b86a", phase: 0.4 },
      { radiusFactor: 0.68, speed: 0.14, size: 9, color: "#7ec8e3", phase: 2.1 },
      { radiusFactor: 0.94, speed: 0.08, size: 7, color: "#d97757", phase: 4.3 }
    ];
  }

  init() {
    this.mode = "menu";
  }

  setMode(mode) {
    this.mode = mode;
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  /**
   * @param {number} dt
   * @param {number} fps
   */
  update(dt, fps = 0) {
    this.elapsed += dt;
    this.fps = fps;
  }

  render() {
    const { ctx, width, height } = this.canvasManager;

    // Deep celestial background
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      10,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75
    );
    bgGrad.addColorStop(0, "#0f172a");
    bgGrad.addColorStop(1, "#050811");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.min(width, height) * 0.36;

    this._renderOrrery(ctx, cx, cy, maxRadius);

    if (this.mode === "playing") {
      ctx.save();
      ctx.fillStyle = "#f5d78e";
      ctx.font = "600 16px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText("G1101 Orrery Polariscope", 20, 32);

      ctx.fillStyle = "#b8aa88";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText("Instrument Active • Press Esc to return to Menu", 20, 52);
      ctx.restore();
    }

    if (this.settings.showFps) {
      ctx.save();
      ctx.fillStyle = "#f5d78e";
      ctx.font = "12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`FPS: ${this.fps}`, 20, height - 18);
      ctx.restore();
    }
  }

  /**
   * Renders the celestial brass orrery rings, polariscope axis, and rotating planets.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} maxRadius
   */
  _renderOrrery(ctx, cx, cy, maxRadius) {
    ctx.save();

    // Engraved brass orbital rings
    for (const planet of this.planets) {
      const r = maxRadius * planet.radiusFactor;
      ctx.strokeStyle = "rgba(212, 168, 79, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle rotating polariscope reticle
    const axisAngle = this.elapsed * 0.12;
    ctx.strokeStyle = "rgba(245, 215, 142, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(axisAngle) * maxRadius, cy - Math.sin(axisAngle) * maxRadius);
    ctx.lineTo(cx + Math.cos(axisAngle) * maxRadius, cy + Math.sin(axisAngle) * maxRadius);
    ctx.stroke();

    // Central brass sun / hub
    const sunGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 18);
    sunGrad.addColorStop(0, "#fff3c4");
    sunGrad.addColorStop(0.5, "#f5d78e");
    sunGrad.addColorStop(1, "rgba(212, 168, 79, 0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rotating planets
    for (const planet of this.planets) {
      const r = maxRadius * planet.radiusFactor;
      const angle = planet.phase + this.elapsed * planet.speed;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;

      // Planet body
      ctx.fillStyle = planet.color;
      ctx.beginPath();
      ctx.arc(px, py, planet.size, 0, Math.PI * 2);
      ctx.fill();

      // Subtle brass rim highlight
      ctx.strokeStyle = "rgba(245, 215, 142, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }
}
