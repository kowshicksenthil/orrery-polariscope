import { Player } from "./Player.js";
import { Level1 } from "./Level1.js";
import { Level2 } from "./Level2.js";
import { Level3 } from "./Level3.js";
import { Level4 } from "./Level4.js";

/**
 * Core game controller for G1101 Orrery Polariscope.
 */
export class Game {
  /**
   * @param {import("../engine/CanvasManager.js").CanvasManager} canvasManager
   * @param {import("../engine/AssetLoader.js").AssetLoader} assets
   * @param {import("../engine/InputManager.js").InputManager} input
   */
  constructor(canvasManager, assets, input, sound = null) {
    this.canvasManager = canvasManager;
    this.assets = assets;
    this.input = input;
    this.sound = sound;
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
    this.targetPolarAngle = 0;
    this.polarMin = 0;
    this.polarMax = Math.PI; // Bounded 0° to 180°
    this.polarStep = Math.PI / 12; // Consistent 15° increments
    this._qWasDown = false;
    this._eWasDown = false;

    this.player = new Player(100, 200);
    this.levelNumber = 1;
    this.level = new Level1();
    this.nearConsole = false;
    this.goalReached = false;
    this.routeChallengeDone = false;
    this.score = 0;
    this.levelScore = 0;
    this.alignmentAwarded = false;
    this.crossingAwarded = false;
    this.unlockedLevel = Math.max(1, Number(localStorage.getItem("g1101_unlocked_level") || 1));
    this.onLevelComplete = null;

    // Interactive bridge & unstable tile state for core feedback
    this.bridgeTargetAngle = Math.PI / 4; // 45 deg
    this.bridgeAligned = false;

    this.unstableTile = {
      state: "solid", // "solid" | "crumbling" | "crumbled"
      timer: 2.0,
      respawn: 0
    };
    this.unstableMap = {
      u1: { state: "solid", timer: 2.0, respawn: 0 },
      u2: { state: "solid", timer: 2.0, respawn: 0 },
      u3: { state: "solid", timer: 2.0, respawn: 0 },
      u4: { state: "solid", timer: 2.0, respawn: 0 }
    };
    this.level4Objectives = { align45: false, align135: false };

    this.hudRefs = {
      pos: document.getElementById("hud-pos"),
      angle: document.getElementById("hud-angle"),
      bridge: document.getElementById("hud-bridge"),
      arm: document.getElementById("hud-arm"),
      tile: document.getElementById("hud-tile"),
      score: document.getElementById("hud-score")
    };

    this.planets = [
      { radiusFactor: 0.42, speed: 0.22, size: 6, color: "#e6b86a", phase: 0.4 },
      { radiusFactor: 0.68, speed: 0.14, size: 9, color: "#7ec8e3", phase: 2.1 },
      { radiusFactor: 0.94, speed: 0.08, size: 7, color: "#d97757", phase: 4.3 }
    ];

    this.particles = [];
    this.stars = Array.from({ length: 45 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: (i % 2) + 0.8,
      phase: i * 0.7
    }));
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

  loadLevel(num) {
    this.levelNumber = num;
    if (num === 4) this.level = new Level4();
    else if (num === 3) this.level = new Level3();
    else if (num === 2) this.level = new Level2();
    else this.level = new Level1();
    this.bridgeTargetAngle = this.level.targetAngle;
    this.restart();
  }

  restart() {
    const { height } = this.canvasManager;
    this.polarAngle = 0;
    this.targetPolarAngle = 0;
    this._qWasDown = false;
    this._eWasDown = false;
    this.paused = false;
    this.goalReached = false;
    this.routeChallengeDone = false;
    this.levelScore = 0;
    this.alignmentAwarded = false;
    this.crossingAwarded = false;
    this.unstableTile = { state: "solid", timer: 2.0, respawn: 0 };
    this.unstableMap = {
      u1: { state: "solid", timer: 2.0, respawn: 0 },
      u2: { state: "solid", timer: 2.0, respawn: 0 },
      u3: { state: "solid", timer: 2.0, respawn: 0 },
      u4: { state: "solid", timer: 2.0, respawn: 0 }
    };
    this.level4Objectives = { align45: false, align135: false };
    const spawn = this.level.getSpawn(height);
    this.player.reset(spawn.x, spawn.y);
  }

  setSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  _getPlatforms() {
    const { width, height } = this.canvasManager;
    if (this.levelNumber >= 3) {
      return this.level.getPlatforms(
        width,
        height,
        this.bridgeAligned,
        this.unstableMap,
        this.elapsed,
        this.polarAngle
      );
    }
    if (this.levelNumber === 2) {
      return this.level.getPlatforms(
        width,
        height,
        this.bridgeAligned,
        this.unstableMap,
        this.elapsed
      );
    }
    return this.level.getPlatforms(
      width,
      height,
      this.bridgeAligned,
      this.unstableTile.state
    );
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

    // Consistent 15° increments on Q/E press + bounded wheel/drag
    const qDown = this.input.isDown("KeyQ");
    const eDown = this.input.isDown("KeyE");
    if (qDown && !this._qWasDown) {
      this.targetPolarAngle -= this.polarStep;
      this.sound?.playBrassClick();
    }
    if (eDown && !this._eWasDown) {
      this.targetPolarAngle += this.polarStep;
      this.sound?.playBrassClick();
    }
    this._qWasDown = qDown;
    this._eWasDown = eDown;

    const wheel = this.input.consumeWheelDelta();
    if (Number.isFinite(wheel) && wheel !== 0) {
      this.targetPolarAngle += Math.sign(wheel) * this.polarStep;
    }

    const drag = this.input.consumeDragDeltaX();
    if (Number.isFinite(drag) && drag !== 0) {
      this.targetPolarAngle += drag * 0.008;
    }

    // Clamp to [0, 180°] and smooth interpolate
    this.targetPolarAngle = Math.max(
      this.polarMin,
      Math.min(this.polarMax, this.targetPolarAngle)
    );
    const lerpFactor = 1 - Math.exp(-14 * dt);
    this.polarAngle += (this.targetPolarAngle - this.polarAngle) * lerpFactor;

    // Check bridge stress alignment (within ~13 deg of target)
    const wasAligned = this.bridgeAligned;
    const angleDiff = Math.abs(Math.sin(this.polarAngle - this.bridgeTargetAngle));
    this.bridgeAligned = angleDiff < 0.22;
    if (this.bridgeAligned && !wasAligned) {
      this.sound?.playBridgeActivate();
      this._spawnParticles(width * 0.5, height * 0.55, "#86efac", 14);
    }

    const { width, height } = this.canvasManager;
    const platforms = this._getPlatforms();
    this.player.update(dt, this.input, platforms, width, height);

    // Check proximity to Polariscope Console
    const con = this.level.getConsoleRect(width, height);
    const pCx = this.player.x + this.player.width / 2;
    const pCy = this.player.y + this.player.height / 2;
    this.nearConsole =
      Math.hypot(pCx - (con.x + con.w / 2), pCy - (con.y + con.h / 2)) < 56;

    // Track Level 4 alignment objectives (45° and 135°)
    if (this.levelNumber === 4) {
      if (Math.abs(Math.sin(this.polarAngle - Math.PI / 4)) < 0.22) {
        this.level4Objectives.align45 = true;
      }
      if (Math.abs(Math.sin(this.polarAngle - (3 * Math.PI) / 4)) < 0.22) {
        this.level4Objectives.align135 = true;
      }
    }

    // Track route challenge progress
    if (this.levelNumber === 1 || (this.bridgeAligned && this.player.x > width * 0.62)) {
      this.routeChallengeDone = true;
    }

    const level4Ready =
      this.levelNumber !== 4 ||
      (this.level4Objectives.align45 && this.level4Objectives.align135);

    // Award scoring for correct alignment (+150) & safe crossing (+200)
    if (this.bridgeAligned && !this.alignmentAwarded) {
      this.alignmentAwarded = true;
      this.levelScore += 150;
      this.score += 150;
    }
    if (this.bridgeAligned && this.player.x > width * 0.62 && !this.crossingAwarded) {
      this.crossingAwarded = true;
      this.levelScore += 200;
      this.score += 200;
    }

    // Check Exit Beacon (requires polariscope alignment + route/alignment objectives)
    const goal = this.level.getGoalRect(width, height);
    if (
      !this.goalReached &&
      this.bridgeAligned &&
      this.routeChallengeDone &&
      level4Ready &&
      this.player.x + this.player.width > goal.x &&
      this.player.x < goal.x + goal.w &&
      this.player.y + this.player.height > goal.y &&
      this.player.y < goal.y + goal.h
    ) {
      this.goalReached = true;
      this.sound?.playLevelComplete();
      this._spawnParticles(goal.x + goal.w / 2, goal.y + goal.h / 2, "#f5d78e", 24);
      this.levelScore += 500;
      this.score += 500;
      if (this.levelNumber >= this.unlockedLevel && this.levelNumber < 4) {
        this.unlockedLevel = this.levelNumber + 1;
        localStorage.setItem("g1101_unlocked_level", String(this.unlockedLevel));
      }
      this.onLevelComplete?.({
        levelNum: this.levelNumber,
        levelScore: this.levelScore,
        totalScore: this.score,
        unlockedLevel: this.unlockedLevel
      });
    }

    // Update unstable tiles (Level 1 single tile or Level 2/3 unstableMap)
    const uTiles = platforms.filter((p) => p.type === "unstable");
    if (this.levelNumber >= 2) {
      for (const [id, uState] of Object.entries(this.unstableMap)) {
        const uTile = uTiles.find((t) => t.id === id);
        if (uState.state === "solid" && uTile && this.player.grounded) {
          const onTile =
            this.player.x + this.player.width > uTile.x &&
            this.player.x < uTile.x + uTile.w &&
            Math.abs(this.player.y + this.player.height - uTile.y) < 3;
          if (onTile) {
            uState.state = "crumbling";
            uState.timer = 2.0;
          }
        } else if (uState.state === "crumbling") {
          uState.timer -= dt;
          if (uState.timer <= 0) {
            uState.timer = 0;
            uState.state = "crumbled";
            uState.respawn = 1.8;
          }
        } else if (uState.state === "crumbled") {
          uState.respawn -= dt;
          if (uState.respawn <= 0) {
            uState.state = "solid";
            uState.timer = 2.0;
          }
        }
      }
    } else {
      const uTile = uTiles[0];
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
    }

    this._updateHud();
    this._updateParticles(dt);
  }

  _spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0.7 + Math.random() * 0.4,
        maxLife: 1.0,
        color
      });
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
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
      let activeTile = this.unstableTile;
      if (this.levelNumber >= 2) {
        const list = Object.values(this.unstableMap);
        activeTile =
          list.find((t) => t.state === "crumbling") ||
          list.find((t) => t.state === "crumbled") ||
          this.unstableTile;
      }
      if (activeTile.state === "solid") {
        tile.textContent = "READY (2.0s)";
        tile.className = "hud-val";
      } else if (activeTile.state === "crumbling") {
        tile.textContent = `${activeTile.timer.toFixed(1)}s`;
        tile.className = "hud-val warn";
      } else {
        tile.textContent = "CRUMBLED";
        tile.className = "hud-val danger";
      }
    }
    if (this.hudRefs.score) {
      this.hudRefs.score.textContent = String(this.score);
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

    // Subtle twinkling celestial starfield
    ctx.save();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.35 * Math.sin(this.elapsed * 1.5 + s.phase);
      ctx.fillStyle = `rgba(245, 215, 142, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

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
    this.level.render(
      ctx,
      width,
      height,
      this.bridgeAligned,
      this.nearConsole,
      this.goalReached,
      this.levelNumber >= 2 ? this.unstableMap : this.unstableTile,
      this.elapsed,
      this.polarAngle
    );

    ctx.save();
    // Epicycle arm polariscope indicator in center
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

    // Display current bounded angle on the polariscope hub
    const deg = Math.round((this.polarAngle * 180) / Math.PI);
    ctx.fillStyle = "#f5d78e";
    ctx.font = "600 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${deg}°`, px, py - 14);

    this.player.render(ctx);

    // Render particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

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
