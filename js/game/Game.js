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

    // Interactive bridge & unstable tile state for core feedback
    this.bridgeTargetAngle = Math.PI / 4; // 45 deg
    this.bridgeAligned = false;

    this.unstableTile = {
      state: "solid", // "solid" | "crumbling" | "crumbled"
      timer: 2.0,
      respawn: 0
    };

    this.hudRefs = {
      pos: document.getElementById("hud-pos"),
      angle: document.getElementById("hud-angle"),
      bridge: document.getElementById("hud-bridge"),
      arm: document.getElementById("hud-arm"),
      tile: document.getElementById("hud-tile")
    };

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
    this.unstableTile = { state: "solid", timer: 2.0, respawn: 0 };
    this.player.reset(90, Math.max(80, height - 120));
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  _getPlatforms() {
    const { width, height } = this.canvasManager;
    const floorY = height - 48;
    const platforms = [
      { x: 0, y: floorY, w: width, h: 48, type: "solid" },
      { x: width * 0.16, y: floorY - 95, w: 130, h: 16, type: "solid" },
      { x: width * 0.68, y: floorY - 110, w: 130, h: 16, type: "solid" }
    ];

    if (this.bridgeAligned) {
      platforms.push({
        x: width * 0.34,
        y: floorY - 125,
        w: 150,
        h: 14,
        type: "bridge"
      });
    }

    if (this.unstableTile.state !== "crumbled") {
      platforms.push({
        x: width * 0.54,
        y: floorY - 155,
        w: 105,
        h: 16,
        type: "unstable"
      });
    }

    return platforms;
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

    // Check bridge stress alignment (within ~13 deg of 45 deg)
    const angleDiff = Math.abs(Math.sin(this.polarAngle - this.bridgeTargetAngle));
    this.bridgeAligned = angleDiff < 0.22;

    const { width, height } = this.canvasManager;
    const platforms = this._getPlatforms();
    this.player.update(dt, this.input, platforms, width, height);

    // Update unstable tile 2.0s crumble timer
    const uTile = platforms.find((p) => p.type === "unstable");
    if (this.unstableTile.state === "solid" && uTile && this.player.grounded) {
      const onTile =
        this.player.x + this.player.width > uTile.x &&
        this.player.x < uTile.x + uTile.w &&
        Math.abs(this.player.y + this.player.height - uTile.y) < 3;
      if (onTile) {
        this.unstableTile.state = "crumbling";
        this.unstableTile.timer = 2.0;
      }
    } else if (this.unstableTile.state === "crumbling") {
      this.unstableTile.timer -= dt;
      if (this.unstableTile.timer <= 0) {
        this.unstableTile.timer = 0;
        this.unstableTile.state = "crumbled";
        this.unstableTile.respawn = 1.8;
      }
    } else if (this.unstableTile.state === "crumbled") {
      this.unstableTile.respawn -= dt;
      if (this.unstableTile.respawn <= 0) {
        this.unstableTile.state = "solid";
        this.unstableTile.timer = 2.0;
      }
    }

    this._updateHud();
  }

  _updateHud() {
    const { pos, angle, bridge, arm, tile } = this.hudRefs;
    if (pos) {
      pos.textContent = `${Math.round(this.player.x)}, ${Math.round(this.player.y)}`;
    }
    if (angle) {
      const deg = ((Math.round((this.polarAngle * 180) / Math.PI) % 360) + 360) % 360;
      angle.textContent = `${deg}°`;
    }
    if (bridge) {
      bridge.textContent = this.bridgeAligned ? "SOLID (45°)" : "UNALIGNED";
      bridge.className = `hud-val ${this.bridgeAligned ? "ok" : "warn"}`;
    }
    if (arm) {
      const vel = 1.1 + 1.68 * Math.cos(this.elapsed * 0.9);
      const isRetro = vel < 0;
      arm.textContent = isRetro ? "RETROGRADE" : "PROGRADE";
      arm.className = `hud-val ${isRetro ? "danger" : "ok"}`;
    }
    if (tile) {
      if (this.unstableTile.state === "solid") {
        tile.textContent = "READY (2.0s)";
        tile.className = "hud-val";
      } else if (this.unstableTile.state === "crumbling") {
        tile.textContent = `${this.unstableTile.timer.toFixed(1)}s`;
        tile.className = "hud-val warn";
      } else {
        tile.textContent = "CRUMBLED";
        tile.className = "hud-val danger";
      }
    }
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
      if (p.type === "bridge") {
        ctx.fillStyle = "rgba(245, 215, 142, 0.25)";
        ctx.strokeStyle = "#f5d78e";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.type === "unstable") {
        const shake = this.unstableTile.state === "crumbling" ? (Math.random() - 0.5) * 3 : 0;
        ctx.fillStyle = this.unstableTile.state === "crumbling" ? "#92400e" : "#5c4018";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x + shake, p.y, p.w, p.h);
        ctx.strokeRect(p.x + shake, p.y, p.w, p.h);
      } else {
        ctx.fillStyle = "#2b2110";
        ctx.strokeStyle = "#d4a84f";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    // Dashed preview when stress-line bridge is unaligned
    if (!this.bridgeAligned) {
      const floorY = height - 48;
      ctx.strokeStyle = "rgba(126, 200, 227, 0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(width * 0.34, floorY - 125, 150, 14);
      ctx.setLineDash([]);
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
