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
    this.ready = false;
  }

  init() {
    this.ready = true;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    this.elapsed += dt;
  }

  render() {
    const { ctx, width, height } = this.canvasManager;

    // Background
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const baseRadius = Math.min(width, height) * 0.28;

    // Polariscope concentric rings
    ctx.save();
    ctx.strokeStyle = "rgba(100, 210, 255, 0.22)";
    ctx.lineWidth = 1.5;

    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (baseRadius * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating polariscope axis
    const angle = this.elapsed * 0.45;
    ctx.strokeStyle = "rgba(100, 210, 255, 0.5)";
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(angle) * baseRadius, cy - Math.sin(angle) * baseRadius);
    ctx.lineTo(cx + Math.cos(angle) * baseRadius, cy + Math.sin(angle) * baseRadius);
    ctx.stroke();

    // Central sun / orrery hub
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting body
    const orbitR = baseRadius * 0.66;
    const px = cx + Math.cos(angle * 1.6) * orbitR;
    const py = cy + Math.sin(angle * 1.6) * orbitR;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    // HUD title
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 16px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("G1101 Orrery Polariscope", 20, 32);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(`Phase 1 Ready • ${width}×${height}`, 20, 52);
    ctx.restore();
  }
}
