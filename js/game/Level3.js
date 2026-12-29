/**
 * Stage 4 - Level 3: The Crystal Transit Ring
 * Features faceted crystal platforms, curved transparent stress-line bridges,
 * and rotating orbital rings in a connected celestial chamber.
 */
export class Level3 {
  constructor() {
    this.name = "Level 3: The Crystal Transit Ring";
    this.targetAngle = Math.PI / 3; // 60 degrees
  }

  /**
   * @param {number} width
   * @param {number} height
   * @param {boolean} bridgeAligned
   */
  getPlatforms(width, height, bridgeAligned) {
    const floorY = height - 48;
    const platforms = [
      // Safety floor
      { x: 0, y: floorY, w: width, h: 48, type: "solid" },
      // Entry crystal dais
      { x: 0, y: floorY - 85, w: width * 0.18, h: 16, type: "crystal" },
      // Console crystal platform
      { x: width * 0.22, y: floorY - 125, w: width * 0.16, h: 16, type: "crystal" },
      // Far-right transit exit platform
      { x: width * 0.78, y: floorY - 140, w: width * 0.22, h: 16, type: "crystal" }
    ];

    // Curved transparent bridge arc (4 stepped segments) when aligned to 60°
    if (bridgeAligned) {
      const arcSteps = [
        { x: width * 0.4, y: floorY - 145, w: width * 0.085, h: 14 },
        { x: width * 0.495, y: floorY - 162, w: width * 0.085, h: 14 },
        { x: width * 0.59, y: floorY - 162, w: width * 0.085, h: 14 },
        { x: width * 0.685, y: floorY - 148, w: width * 0.085, h: 14 }
      ];
      for (const seg of arcSteps) {
        platforms.push({ ...seg, type: "bridge" });
      }
    }

    return platforms;
  }

  getSpawn(height) {
    return { x: 40, y: Math.max(60, height - 48 - 85 - 42) };
  }

  getConsoleRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.28,
      y: floorY - 125 - 34,
      w: 32,
      h: 34
    };
  }

  getGoalRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.88,
      y: floorY - 140 - 42,
      w: 28,
      h: 42
    };
  }

  _drawOrbitalRings(ctx, cx, cy, elapsed) {
    ctx.save();
    const rings = [
      { r: 120, speed: 0.25, color: "rgba(126, 200, 227, 0.22)" },
      { r: 175, speed: -0.18, color: "rgba(212, 168, 79, 0.25)" },
      { r: 230, speed: 0.12, color: "rgba(126, 200, 227, 0.16)" }
    ];

    for (const ring of rings) {
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
      ctx.stroke();

      const a = elapsed * ring.speed;
      const ox = cx + Math.cos(a) * ring.r;
      const oy = cy + Math.sin(a) * ring.r;
      ctx.fillStyle = "#7ec8e3";
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  render(
    ctx,
    width,
    height,
    bridgeAligned,
    nearConsole,
    goalReached,
    _unused,
    elapsed = 0
  ) {
    const floorY = height - 48;

    // Rotating orbital rings in background
    this._drawOrbitalRings(ctx, width * 0.56, floorY - 135, elapsed);

    const platforms = this.getPlatforms(width, height, bridgeAligned);

    ctx.save();
    for (const p of platforms) {
      if (p.type === "bridge") {
        ctx.save();
        ctx.shadowColor = "rgba(134, 239, 172, 0.85)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(134, 239, 172, 0.22)";
        ctx.strokeStyle = "#86efac";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.restore();
      } else if (p.type === "crystal") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
        ctx.strokeStyle = "#7ec8e3";
        ctx.lineWidth = 1.75;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        // Inner crystal facet line
        ctx.strokeStyle = "rgba(245, 215, 142, 0.45)";
        ctx.beginPath();
        ctx.moveTo(p.x + 6, p.y + p.h / 2);
        ctx.lineTo(p.x + p.w - 6, p.y + p.h / 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#2b2110";
        ctx.strokeStyle = "#d4a84f";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    // Unaligned curved bridge preview
    if (!bridgeAligned) {
      const arcSteps = [
        { x: width * 0.4, y: floorY - 145, w: width * 0.085, h: 14 },
        { x: width * 0.495, y: floorY - 162, w: width * 0.085, h: 14 },
        { x: width * 0.59, y: floorY - 162, w: width * 0.085, h: 14 },
        { x: width * 0.685, y: floorY - 148, w: width * 0.085, h: 14 }
      ];
      ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      for (const seg of arcSteps) {
        ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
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

    ctx.fillStyle = bridgeAligned ? "#86efac" : "#7ec8e3";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      bridgeAligned
        ? "CRYSTAL TRANSIT RING ALIGNED (60°) • CROSS THE ARC"
        : "Level 3: The Crystal Transit Ring • Align Polariscope to 60°",
      width / 2,
      floorY - 195
    );
    ctx.restore();
  }
}
