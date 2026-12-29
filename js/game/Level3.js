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
   * @param {boolean} _bridgeAligned
   * @param {Record<string, { state: string, timer: number }>} [unstableMap]
   * @param {number} [elapsed]
   * @param {number} [polarAngle]
   */
  getPlatforms(width, height, _bridgeAligned, unstableMap = {}, elapsed = 0, polarAngle = 0) {
    const floorY = height - 48;
    const platforms = [
      { x: 0, y: floorY, w: width * 0.38, h: 48, type: "solid" },
      { x: width * 0.78, y: floorY, w: width * 0.22, h: 48, type: "solid" },
      { x: 0, y: floorY - 85, w: width * 0.18, h: 16, type: "crystal" },
      { x: width * 0.22, y: floorY - 125, w: width * 0.16, h: 16, type: "crystal" },
      { x: width * 0.78, y: floorY - 140, w: width * 0.22, h: 16, type: "crystal" }
    ];

    // Two moving orbital arms with opposite rotation directions
    const a1 = elapsed * 0.75; // Clockwise
    const a2 = -elapsed * 0.65; // Counter-clockwise
    platforms.push(
      {
        x: width * 0.48 + Math.cos(a1) * 42 - 36,
        y: Math.min(floorY - 90, Math.max(floorY - 240, floorY - 190 + Math.sin(a1) * 42)),
        w: 72,
        h: 14,
        type: "arm-carriage",
        dir: 1
      },
      {
        x: width * 0.66 + Math.cos(a2) * 42 - 36,
        y: Math.min(floorY - 90, Math.max(floorY - 240, floorY - 190 + Math.sin(a2) * 42)),
        w: 72,
        h: 14,
        type: "arm-carriage",
        dir: -1
      }
    );

    // Crumbling tile between the two orbital arms
    const u3State = unstableMap?.u3?.state || "solid";
    if (u3State !== "crumbled") {
      platforms.push({
        id: "u3",
        x: width * 0.54,
        y: floorY - 160,
        w: 72,
        h: 16,
        type: "unstable"
      });
    }

    const netAAligned = Math.abs(Math.sin(polarAngle - Math.PI / 3)) < 0.22; // 60°
    const netBAligned = Math.abs(Math.sin(polarAngle - (2 * Math.PI) / 3)) < 0.22; // 120°

    if (netAAligned) {
      platforms.push(
        { x: width * 0.4, y: floorY - 145, w: width * 0.085, h: 14, type: "bridge", net: "A" },
        { x: width * 0.495, y: floorY - 162, w: width * 0.085, h: 14, type: "bridge", net: "A" }
      );
    }

    if (netBAligned) {
      platforms.push(
        { x: width * 0.59, y: floorY - 162, w: width * 0.085, h: 14, type: "bridge", net: "B" },
        { x: width * 0.685, y: floorY - 148, w: width * 0.085, h: 14, type: "bridge", net: "B" }
      );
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
    unstableMap = {},
    elapsed = 0,
    polarAngle = 0
  ) {
    const floorY = height - 48;

    // Rotating orbital rings in background
    this._drawOrbitalRings(ctx, width * 0.56, floorY - 135, elapsed);

    const platforms = this.getPlatforms(width, height, bridgeAligned, unstableMap, elapsed, polarAngle);
    const netAAligned = Math.abs(Math.sin(polarAngle - Math.PI / 3)) < 0.22;
    const netBAligned = Math.abs(Math.sin(polarAngle - (2 * Math.PI) / 3)) < 0.22;

    ctx.save();
    for (const p of platforms) {
      if (p.type === "arm-carriage") {
        ctx.fillStyle = p.dir === 1 ? "#1e3a5f" : "#5b21b6";
        ctx.strokeStyle = p.dir === 1 ? "#7ec8e3" : "#c4b5fd";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.type === "unstable") {
        const uState = unstableMap?.u3 || { state: "solid", timer: 2.0 };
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
      } else if (p.type === "bridge") {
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

    // Unaligned bridge network previews
    const previewArcs = [
      ...(netAAligned
        ? []
        : [
            { x: width * 0.4, y: floorY - 145, w: width * 0.085, h: 14 },
            { x: width * 0.495, y: floorY - 162, w: width * 0.085, h: 14 }
          ]),
      ...(netBAligned
        ? []
        : [
            { x: width * 0.59, y: floorY - 162, w: width * 0.085, h: 14 },
            { x: width * 0.685, y: floorY - 148, w: width * 0.085, h: 14 }
          ])
    ];
    if (previewArcs.length > 0) {
      ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      for (const seg of previewArcs) {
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
