import { Player } from "./Player.js";

/**
 * Core game controller for G1101 Orrery Polariscope.
 */
export class Game {
  /**
   * @param {import("../engine/CanvasManager.js").CanvasManager} canvasManager
   * @param {import("../engine/AssetLoader.js").AssetLoader} assets
   * @param {import("../engine/InputManager.js").InputManager} input
   */
  constructor(canvasManager, assets, input) {
    this.canvasManager = canvasManager;
    this.assets = assets;
    this.input = input;
    this.elapsed = 0;
    this.mode = "menu"; // "menu" | "playing"
    this.paused = false;
    this.settings = {
      sfx: true,
      music: true,
      showFps: false
    };
    this.fps = 0;

    this.polarAngle = 0;
    this.player = new Player(100, 200);

    this.planets = [
      { radiusFactor: 0.42, speed: 0.22, size: 6, color: "#e6b86a", phase: 0.4 },
      { radiusFactor: 0.68, speed: 0.14, size: 9, color: "#7ec8e3", phase: 2.1 },
      { radiusFactor: 0.94, speed: 0.08, size: 7, color: "#d97757", phase: 4.3 }
    ];
  }

  init() {
    this.mode = "menu";
    this.restart();
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === "playing") {
      this.paused = false;
      this.restart();
    }
  }

  togglePause() {
    if (this.mode !== "playing") return;
    this.paused = !this.paused;
  }

  restart() {
    const { height } = this.canvasManager;
    this.polarAngle = 0;
    this.paused = false;
    this.player.reset(90, Math.max(80, height - 120));
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  _getPlatforms() {
    const { width, height } = this.canvasManager;
    const floorY = height - 48;
    return [
      { x: 0, y: floorY, w: width, h: 48 },
      { x: width * 0.18, y: floorY - 95, w: 140, h: 16 },
      { x: width * 0.45, y: floorY - 165, w: 160, h: 16 },
      { x: width * 0.72, y: floorY - 110, w: 140, h: 16 }
    ];
  }

  /**
   * @param {number} dt
   * @param {number} fps
   */
  update(dt, fps = 0) {
    this.fps = fps;

    if (this.mode === "menu") {
      this.elapsed += dt;
      return;
    }

    if (this.paused) return;

    this.elapsed += dt;

    // Rotate epicycle arm polariscope via Q/E or mouse wheel/drag
    const rotSpeed = 2.2;
    if (this.input.isDown("KeyQ")) this.polarAngle -= rotSpeed * dt;
    if (this.input.isDown("KeyE")) this.polarAngle += rotSpeed * dt;
    this.polarAngle += this.input.consumeWheelDelta() * 0.0025;
    this.polarAngle += this.input.consumeDragDeltaX() * 0.008;

    const { width, height } = this.canvasManager;
    const platforms = this._getPlatforms();
    this.player.update(dt, this.input, platforms, width, height);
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
      this._renderPlayfield(ctx, width, height);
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

  _renderPlayfield(ctx, width, height) {
    const platforms = this._getPlatforms();

    ctx.save();
    for (const p of platforms) {
      ctx.fillStyle = "#2b2110";
      ctx.strokeStyle = "#d4a84f";
      ctx.lineWidth = 1.5;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Epicycle arm polariscope indicator in upper-left/center
    const px = width / 2;
    const py = height / 2 - 40;
    const armLen = 78;
    const ex = px + Math.cos(this.polarAngle) * armLen;
    const ey = py + Math.sin(this.polarAngle) * armLen;

    ctx.strokeStyle = "rgba(126, 200, 227, 0.7)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.fillStyle = "#7ec8e3";
    ctx.beginPath();
    ctx.arc(ex, ey, 6, 0, Math.PI * 2);
    ctx.fill();

    this.player.render(ctx);

    // HUD text
    const deg = Math.round(((this.polarAngle * 180) / Math.PI) % 360);
    ctx.fillStyle = "#f5d78e";
    ctx.font = "600 15px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("G1101 Orrery Polariscope", 20, 30);

    ctx.fillStyle = "#b8aa88";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(
      `Polariscope: ${(deg + 360) % 360}°  •  Move: A/D  •  Jump: Space  •  Rotate: Q/E or Mouse`,
      20,
      50
    );

    if (this.paused) {
      ctx.fillStyle = "rgba(5, 8, 17, 0.65)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#f5d78e";
      ctx.font = "600 32px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", width / 2, height / 2);
      ctx.fillStyle = "#b8aa88";
      ctx.font = "14px system-ui, sans-serif";
      ctx.fillText("Press P to Resume • R to Restart", width / 2, height / 2 + 30);
    }
    ctx.restore();
  }

  _renderOrrery(ctx, cx, cy, maxRadius) {
    ctx.save();

    for (const planet of this.planets) {
      const r = maxRadius * planet.radiusFactor;
      ctx.strokeStyle = "rgba(212, 168, 79, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const axisAngle = this.mode === "playing" ? this.polarAngle : this.elapsed * 0.12;
    ctx.strokeStyle = "rgba(245, 215, 142, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(axisAngle) * maxRadius, cy - Math.sin(axisAngle) * maxRadius);
    ctx.lineTo(cx + Math.cos(axisAngle) * maxRadius, cy + Math.sin(axisAngle) * maxRadius);
    ctx.stroke();

    const sunGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 18);
    sunGrad.addColorStop(0, "#fff3c4");
    sunGrad.addColorStop(0.5, "#f5d78e");
    sunGrad.addColorStop(1, "rgba(212, 168, 79, 0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();

    for (const planet of this.planets) {
      const r = maxRadius * planet.radiusFactor;
      const angle = planet.phase + this.elapsed * planet.speed;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;

      ctx.fillStyle = planet.color;
      ctx.beginPath();
      ctx.arc(px, py, planet.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(245, 215, 142, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }
}
