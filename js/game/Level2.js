/**
 * Stage 2 - Level 2: Epicycle Vault
 * Requires aligning the polariscope to 120° to reveal the stress-line bridge
 * and crossing unstable floor tiles to reach the exit beacon.
 */
export class Level2 {
  constructor() {
    this.name = "Level 2: Epicycle Vault";
    this.targetAngle = (2 * Math.PI) / 3; // 120 degrees
  }

  /**
   * @param {number} width
   * @param {number} height
   * @param {boolean} bridgeAligned
   * @param {"solid" | "crumbling" | "crumbled"} [unstableState]
   */
  getPlatforms(width, height, bridgeAligned, unstableState = "solid") {
    const floorY = height - 48;
    const platforms = [
      { x: 0, y: floorY, w: width, h: 48, type: "solid" },
      { x: 0, y: floorY - 85, w: width * 0.2, h: 16, type: "solid" },
      { x: width * 0.28, y: floorY - 130, w: width * 0.16, h: 16, type: "solid" },
      { x: width * 0.76, y: floorY - 150, w: width * 0.24, h: 16, type: "solid" }
    ];

    if (unstableState !== "crumbled") {
      platforms.push({
        x: width * 0.46,
        y: floorY - 135,
        w: 96,
        h: 16,
        type: "unstable"
      });
    }

    if (bridgeAligned) {
      const startX = width * 0.58;
      const tileW = (width * 0.16) / 2;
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

  getSpawn(height) {
    return { x: 42, y: Math.max(60, height - 48 - 85 - 42) };
  }

  getConsoleRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.34,
      y: floorY - 130 - 34,
      w: 32,
      h: 34
    };
  }

  getGoalRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.87,
      y: floorY - 150 - 42,
      w: 28,
      h: 42
    };
  }

  render(
    ctx,
    width,
    height,
    bridgeAligned,
    nearConsole,
    goalReached,
    unstableTile = { state: "solid", timer: 2.0 }
  ) {
    const floorY = height - 48;
    const platforms = this.getPlatforms(width, height, bridgeAligned, unstableTile.state);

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
      } else if (p.type === "unstable") {
        const isCrumbling = unstableTile.state === "crumbling";
        const shake = isCrumbling ? (Math.random() - 0.5) * 3 : 0;
        ctx.fillStyle = isCrumbling ? "#92400e" : "#5c4018";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x + shake, p.y, p.w, p.h);
        ctx.strokeRect(p.x + shake, p.y, p.w, p.h);
        if (isCrumbling) {
          const pct = Math.max(0, Math.min(1, unstableTile.timer / 2.0));
          ctx.fillStyle = "#f87171";
          ctx.fillRect(p.x + shake + 2, p.y + p.h - 4, (p.w - 4) * pct, 2.5);
          ctx.fillStyle = "#fbbf24";
          ctx.font = "600 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`${unstableTile.timer.toFixed(1)}s`, p.x + p.w / 2, p.y - 6);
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
      const startX = width * 0.58;
      const tileW = (width * 0.16) / 2;
      ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      for (let i = 0; i < 2; i++) {
        ctx.strokeRect(startX + i * (tileW + 4), floorY - 145, tileW - 4, 14);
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

    ctx.fillStyle = "#b8aa88";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Level 2: Epicycle Vault • Align Polariscope to 120°", width / 2, floorY - 175);
    ctx.restore();
  }
}
