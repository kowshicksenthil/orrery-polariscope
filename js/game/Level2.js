/**
 * Stage 3 - Level 2: Retrograde Orrery
 * Features multi-tiered brass platforms, transparent stress-line bridges,
 * animated interlocking brass gears, and moving retrograde planetary arms.
 */
export class Level2 {
  constructor() {
    this.name = "Level 2: Retrograde Orrery";
    this.targetAngle = (2 * Math.PI) / 3; // 120 degrees
  }

  /**
   * @param {number} width
   * @param {number} height
   * @param {boolean} bridgeAligned
   * @param {Record<string, { state: string, timer: number }>} [unstableMap]
   * @param {number} [elapsed]
   */
  getPlatforms(width, height, bridgeAligned, unstableMap = {}, elapsed = 0) {
    const floorY = height - 48;
    const platforms = [
      { x: 0, y: floorY, w: width * 0.30, h: 48, type: "solid" },
      { x: width * 0.84, y: floorY, w: width * 0.16, h: 48, type: "solid" },
      // Entry ledge
      { x: 0, y: floorY - 80, w: width * 0.16, h: 16, type: "solid" },
      // Lower-mid stepping platform
      { x: width * 0.18, y: floorY - 115, w: width * 0.12, h: 16, type: "solid" },
      // Console deck
      { x: width * 0.32, y: floorY - 150, w: width * 0.15, h: 16, type: "solid" },
      // Mid-right landing
      { x: width * 0.62, y: floorY - 140, w: width * 0.12, h: 16, type: "solid" },
      // Far-right exit platform
      { x: width * 0.84, y: floorY - 165, w: width * 0.16, h: 16, type: "solid" }
    ];

    // Predictable retrograde planetary arm carriage
    const arm = this.getPlanetaryArmState(width, height, elapsed);
    platforms.push({
      x: arm.x - 42,
      y: arm.y,
      w: 84,
      h: 14,
      type: "arm-carriage",
      retrograde: arm.retrograde
    });

    // Group of 2 unstable tiles with fair jump distances
    const uSpecs = [
      { id: "u1", x: width * 0.72, y: floorY - 152, w: 66, h: 16 },
      { id: "u2", x: width * 0.785, y: floorY - 160, w: 66, h: 16 }
    ];
    for (const u of uSpecs) {
      const st = unstableMap[u.id]?.state || "solid";
      if (st !== "crumbled") {
        platforms.push({ ...u, type: "unstable" });
      }
    }

    if (bridgeAligned) {
      // Transparent bridge span between Console deck (47%) and Mid-right landing (62%)
      const startX = width * 0.48;
      const tileW = (width * 0.13) / 2;
      for (let i = 0; i < 2; i++) {
        platforms.push({
          x: startX + i * (tileW + 4),
          y: floorY - 145,
          w: tileW - 4,
          h: 14,
          type: "bridge"
        });
      }
    }

    return platforms;
  }

  getPlanetaryArmState(width, height, elapsed) {
    const floorY = height - 48;
    const cx = width * 0.54;
    const cy = floorY - 195;
    const length = 54;
    const angle = elapsed * 0.8 + Math.sin(elapsed * 0.8) * 1.1;
    const vel = 0.8 + 0.88 * Math.cos(elapsed * 0.8);
    return {
      cx,
      cy,
      x: cx + Math.cos(angle) * length,
      y: Math.min(floorY - 90, Math.max(floorY - 250, cy + Math.sin(angle) * length)),
      retrograde: vel < 0
    };
  }

  getSpawn(height) {
    return { x: 36, y: Math.max(60, height - 48 - 80 - 42) };
  }

  getConsoleRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.38,
      y: floorY - 150 - 34,
      w: 32,
      h: 34
    };
  }

  getGoalRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.9,
      y: floorY - 165 - 42,
      w: 28,
      h: 42
    };
  }

  _drawBrassGear(ctx, cx, cy, radius, teeth, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = "rgba(212, 168, 79, 0.28)";
    ctx.fillStyle = "rgba(43, 33, 16, 0.35)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
      const rIn = radius - 6;
      const rOut = radius;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawPlanetaryArm(ctx, cx, cy, length, angle, isRetrograde) {
    const px = cx + Math.cos(angle) * length;
    const py = cy + Math.sin(angle) * length;

    ctx.save();
    ctx.strokeStyle = "rgba(212, 168, 79, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = isRetrograde ? "#f87171" : "#7ec8e3";
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f5d78e";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  render(
    ctx,
    width,
    height,
    bridgeAligned,
    nearConsole,
    goalReached,
    unstableMap = {},
    elapsed = 0
  ) {
    const floorY = height - 48;

    // Background brass gears
    this._drawBrassGear(ctx, width * 0.24, floorY - 210, 44, 12, elapsed * 0.4);
    this._drawBrassGear(ctx, width * 0.24 + 78, floorY - 180, 34, 10, -elapsed * 0.52);
    this._drawBrassGear(ctx, width * 0.72, floorY - 220, 48, 14, elapsed * 0.3);

    // Moving retrograde planetary arms
    const armAngle1 = elapsed * 0.9 + Math.sin(elapsed * 0.9) * 1.4;
    const armVel1 = 0.9 + 1.26 * Math.cos(elapsed * 0.9);
    this._drawPlanetaryArm(ctx, width * 0.54, height * 0.32, 68, armAngle1, armVel1 < 0);

    const armAngle2 = -elapsed * 0.65 + Math.cos(elapsed * 0.75) * 1.1;
    const armVel2 = -0.65 - 0.825 * Math.sin(elapsed * 0.75);
    this._drawPlanetaryArm(ctx, width * 0.82, height * 0.26, 46, armAngle2, armVel2 < 0);

    const platforms = this.getPlatforms(width, height, bridgeAligned, unstableMap, elapsed);

    ctx.save();
    for (const p of platforms) {
      if (p.type === "arm-carriage") {
        ctx.fillStyle = p.retrograde ? "#7f1d1d" : "#1e3a5f";
        ctx.strokeStyle = p.retrograde ? "#f87171" : "#7ec8e3";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.type === "bridge") {
        ctx.save();
        ctx.shadowColor = "rgba(134, 239, 172, 0.85)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(134, 239, 172, 0.22)";
        ctx.strokeStyle = "#86efac";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        ctx.shadowBlur = 6;
        ctx.strokeStyle = "#f5d78e";
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        for (let sx = p.x + 8; sx < p.x + p.w - 4; sx += 14) {
          ctx.moveTo(sx, p.y + p.h - 2);
          ctx.lineTo(sx + 10, p.y + 2);
        }
        ctx.stroke();
        ctx.restore();
      } else if (p.type === "unstable") {
        const uState = unstableMap[p.id] || { state: "solid", timer: 2.0 };
        const isCrumbling = uState.state === "crumbling";
        const shake = isCrumbling ? (Math.random() - 0.5) * 3 : 0;
        ctx.fillStyle = isCrumbling ? "#92400e" : "#5c4018";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x + shake, p.y, p.w, p.h);
        ctx.strokeRect(p.x + shake, p.y, p.w, p.h);
        if (isCrumbling) {
          const pct = Math.max(0, Math.min(1, uState.timer / 2.0));
          ctx.fillStyle = "#f87171";
          ctx.fillRect(p.x + shake + 2, p.y + p.h - 4, (p.w - 4) * pct, 2.5);
          ctx.fillStyle = "#fbbf24";
          ctx.font = "600 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`${uState.timer.toFixed(1)}s`, p.x + p.w / 2, p.y - 6);
        }
      } else {
        ctx.fillStyle = "#2b2110";
        ctx.strokeStyle = "#d4a84f";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    if (!bridgeAligned) {
      const startX = width * 0.48;
      const tileW = (width * 0.13) / 2;
      ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      for (let i = 0; i < 2; i++) {
        const tx = startX + i * (tileW + 4);
        const tw = tileW - 4;
        const ty = floorY - 145;
        ctx.strokeRect(tx, ty, tw, 14);
        ctx.beginPath();
        for (let sx = tx + 8; sx < tx + tw - 4; sx += 14) {
          ctx.moveTo(sx, ty + 12);
          ctx.lineTo(sx + 10, ty + 2);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    const con = this.getConsoleRect(width, height);
    ctx.fillStyle = nearConsole ? "#4a3818" : "#332610";
    ctx.strokeStyle = nearConsole ? "#fff3c4" : "#d4a84f";
    ctx.lineWidth = 2;
    ctx.fillRect(con.x, con.y, con.w, con.h);
    ctx.strokeRect(con.x, con.y, con.w, con.h);

    const goal = this.getGoalRect(width, height);
    ctx.fillStyle = goalReached ? "rgba(134, 239, 172, 0.35)" : "rgba(245, 215, 142, 0.2)";
    ctx.strokeStyle = goalReached ? "#86efac" : "#f5d78e";
    ctx.lineWidth = 2;
    ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
    ctx.strokeRect(goal.x, goal.y, goal.w, goal.h);

    ctx.fillStyle = bridgeAligned ? "#86efac" : "#fbbf24";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      bridgeAligned
        ? "ALIGNMENT LOCKED (120°) • STRESS-LINE BRIDGE ACTIVE"
        : "Level 2: Retrograde Orrery • Rotate Polariscope to 120°",
      width / 2,
      floorY - 190
    );
    ctx.restore();
  }
}
