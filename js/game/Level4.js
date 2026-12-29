/**
 * Stage 5 - Level 4: Celestial Core
 * The final brass observatory chamber with layered platforms,
 * multiple transparent stress-line bridges, and a central planetary mechanism.
 */
export class Level4 {
  constructor() {
    this.name = "Level 4: Celestial Core";
    this.targetAngle = Math.PI / 4; // 45 degrees primary
  }

  /**
   * @param {number} width
   * @param {number} height
   * @param {boolean} _bridgeAligned
   * @param {any} _unstableMap
   * @param {number} _elapsed
   * @param {number} [polarAngle]
   */
  getPlatforms(width, height, _bridgeAligned, _unstableMap = {}, _elapsed = 0, polarAngle = 0) {
    const floorY = height - 48;
    const platforms = [
      { x: 0, y: floorY, w: width * 0.48, h: 48, type: "solid" },
      { x: width * 0.82, y: floorY, w: width * 0.18, h: 48, type: "solid" },
      // Layered brass observatory platforms
      { x: 0, y: floorY - 80, w: width * 0.16, h: 16, type: "solid" },
      { x: width * 0.2, y: floorY - 115, w: width * 0.13, h: 16, type: "solid" },
      { x: width * 0.36, y: floorY - 155, w: width * 0.12, h: 16, type: "solid" },
      { x: width * 0.62, y: floorY - 155, w: width * 0.11, h: 16, type: "solid" },
      { x: width * 0.82, y: floorY - 175, w: width * 0.18, h: 16, type: "solid" }
    ];

    const bridge1Aligned = Math.abs(Math.sin(polarAngle - Math.PI / 4)) < 0.22; // 45°
    const bridge2Aligned = Math.abs(Math.sin(polarAngle - (3 * Math.PI) / 4)) < 0.22; // 135°

    // Retrograde planetary arm carriage
    const armAngle = _elapsed * 1.15 + Math.sin(_elapsed * 1.15) * 1.1;
    const armVel = 1.15 + 1.265 * Math.cos(_elapsed * 1.15);
    platforms.push({
      x: width * 0.55 + Math.cos(armAngle) * 44 - 36,
      y: Math.min(floorY - 95, Math.max(floorY - 235, floorY - 175 + Math.sin(armAngle) * 44)),
      w: 72,
      h: 14,
      type: "arm-carriage",
      retrograde: armVel < 0
    });

    // 2-second crumbling tile
    const u4State = _unstableMap?.u4?.state || "solid";
    if (u4State !== "crumbled") {
      platforms.push({
        id: "u4",
        x: width * 0.65,
        y: floorY - 160,
        w: 66,
        h: 16,
        type: "unstable"
      });
    }

    if (bridge1Aligned) {
      platforms.push({
        x: width * 0.49,
        y: floorY - 155,
        w: width * 0.12,
        h: 14,
        type: "bridge"
      });
    }

    if (bridge2Aligned) {
      platforms.push({
        x: width * 0.74,
        y: floorY - 165,
        w: width * 0.07,
        h: 14,
        type: "bridge"
      });
    }

    return platforms;
  }

  getSpawn(height) {
    return { x: 36, y: Math.max(60, height - 48 - 80 - 42) };
  }

  getConsoleRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.4,
      y: floorY - 155 - 34,
      w: 32,
      h: 34
    };
  }

  getGoalRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.89,
      y: floorY - 175 - 42,
      w: 28,
      h: 42
    };
  }

  _drawCentralMechanism(ctx, cx, cy, elapsed) {
    ctx.save();
    // Outer brass ring
    ctx.strokeStyle = "rgba(212, 168, 79, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 95, 0, Math.PI * 2);
    ctx.stroke();

    // Inner counter-rotating ring
    ctx.strokeStyle = "rgba(126, 200, 227, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();

    // Central glowing Celestial Core
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
    grad.addColorStop(0, "#fffbeb");
    grad.addColorStop(0.5, "#f5d78e");
    grad.addColorStop(1, "rgba(212, 168, 79, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting core satellites
    for (let i = 0; i < 3; i++) {
      const a = elapsed * (0.45 + i * 0.15) * (i % 2 === 0 ? 1 : -1) + i * 2.1;
      const r = 62 + i * 16;
      ctx.fillStyle = i === 1 ? "#7ec8e3" : "#f5d78e";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0, Math.PI * 2);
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

    this._drawCentralMechanism(ctx, width * 0.55, floorY - 195, elapsed);

    const platforms = this.getPlatforms(width, height, bridgeAligned, unstableMap, elapsed, polarAngle);
    const bridge1Aligned = Math.abs(Math.sin(polarAngle - Math.PI / 4)) < 0.22;
    const bridge2Aligned = Math.abs(Math.sin(polarAngle - (3 * Math.PI) / 4)) < 0.22;

    ctx.save();
    for (const p of platforms) {
      if (p.type === "arm-carriage") {
        ctx.fillStyle = p.retrograde ? "#7f1d1d" : "#1e3a5f";
        ctx.strokeStyle = p.retrograde ? "#f87171" : "#7ec8e3";
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      } else if (p.type === "unstable") {
        const uState = unstableMap?.u4 || { state: "solid", timer: 2.0 };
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
      } else {
        ctx.fillStyle = "#2b2110";
        ctx.strokeStyle = "#d4a84f";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    if (!bridge1Aligned) ctx.strokeRect(width * 0.49, floorY - 155, width * 0.12, 14);
    if (!bridge2Aligned) ctx.strokeRect(width * 0.74, floorY - 165, width * 0.07, 14);
    ctx.setLineDash([]);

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

    ctx.fillStyle = "#f5d78e";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Level 4: Celestial Core • Align Bridges (45° & 135°) to Reach the Core Exit",
      width / 2,
      floorY - 210
    );
    ctx.restore();
  }
}
