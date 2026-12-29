/**
 * Stage 2 - Level 1: Brass Observatory
 * Controlled tutorial room teaching basic movement, polariscope console alignment,
 * and transparent stress-line bridge tiles.
 */
export class Level1 {
  constructor() {
    this.name = "Level 1: Brass Observatory";
    this.targetAngle = Math.PI / 4; // 45 degrees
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
      // Entry ledge
      { x: 0, y: floorY - 70, w: width * 0.22, h: 16, type: "solid" },
      // Central observatory deck (houses Polariscope Console)
      { x: width * 0.26, y: floorY - 100, w: width * 0.22, h: 16, type: "solid" },
      // Far-right exit platform
      { x: width * 0.74, y: floorY - 125, w: width * 0.26, h: 16, type: "solid" }
    ];

    // Transparent bridge tiles spanning 48% -> 74%
    if (bridgeAligned) {
      const startX = width * 0.49;
      const tileW = (width * 0.24) / 3;
      for (let i = 0; i < 3; i++) {
        platforms.push({
          x: startX + i * (tileW + 4),
          y: floorY - 115,
          w: tileW - 4,
          h: 14,
          type: "bridge"
        });
      }
    }

    return platforms;
  }

  getSpawn(height) {
    return { x: 48, y: Math.max(60, height - 48 - 70 - 42) };
  }

  getConsoleRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.35,
      y: floorY - 100 - 34,
      w: 32,
      h: 34
    };
  }

  getGoalRect(width, height) {
    const floorY = height - 48;
    return {
      x: width * 0.86,
      y: floorY - 125 - 42,
      w: 28,
      h: 42
    };
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} width
   * @param {number} height
   * @param {boolean} bridgeAligned
   * @param {boolean} nearConsole
   * @param {boolean} goalReached
   */
  render(ctx, width, height, bridgeAligned, nearConsole, goalReached) {
    const floorY = height - 48;
    const platforms = this.getPlatforms(width, height, bridgeAligned);

    ctx.save();

    // Render platforms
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

        // Highlighted internal stress lines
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
      } else {
        ctx.fillStyle = "#2b2110";
        ctx.strokeStyle = "#d4a84f";
        ctx.lineWidth = 1.5;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    }

    // Transparent unaligned bridge tile outlines with faint internal stress lines
    if (!bridgeAligned) {
      const startX = width * 0.49;
      const tileW = (width * 0.24) / 3;
      ctx.fillStyle = "rgba(126, 200, 227, 0.06)";
      ctx.strokeStyle = "rgba(126, 200, 227, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      for (let i = 0; i < 3; i++) {
        const tx = startX + i * (tileW + 4);
        const tw = tileW - 4;
        const ty = floorY - 115;
        ctx.fillRect(tx, ty, tw, 14);
        ctx.strokeRect(tx, ty, tw, 14);

        // Faint unaligned stress lines
        ctx.beginPath();
        for (let sx = tx + 8; sx < tx + tw - 4; sx += 14) {
          ctx.moveTo(sx, ty + 12);
          ctx.lineTo(sx + 10, ty + 2);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Polariscope Console
    const con = this.getConsoleRect(width, height);
    ctx.fillStyle = nearConsole ? "#4a3818" : "#332610";
    ctx.strokeStyle = nearConsole ? "#fff3c4" : "#d4a84f";
    ctx.lineWidth = 2;
    ctx.fillRect(con.x, con.y, con.w, con.h);
    ctx.strokeRect(con.x, con.y, con.w, con.h);

    // Console lens
    ctx.fillStyle = bridgeAligned ? "#86efac" : "#7ec8e3";
    ctx.beginPath();
    ctx.arc(con.x + con.w / 2, con.y + 12, 7, 0, Math.PI * 2);
    ctx.fill();

    // Exit Beacon
    const goal = this.getGoalRect(width, height);
    ctx.fillStyle = goalReached ? "rgba(134, 239, 172, 0.35)" : "rgba(245, 215, 142, 0.2)";
    ctx.strokeStyle = goalReached ? "#86efac" : "#f5d78e";
    ctx.lineWidth = 2;
    ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
    ctx.strokeRect(goal.x, goal.y, goal.w, goal.h);

    // Diegetic tutorial labels
    ctx.fillStyle = "#b8aa88";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("1. Move (A/D) & Jump (Space)", width * 0.11, floorY - 82);
    ctx.fillText(
      nearConsole ? "Console Active: Rotate (Q/E or Mouse) to 45°" : "2. Polariscope Console",
      con.x + con.w / 2,
      con.y - 10
    );
    ctx.fillText(
      bridgeAligned ? "3. Bridge Aligned — Cross!" : "3. Transparent Bridge (Align 45°)",
      width * 0.61,
      floorY - 128
    );

    if (goalReached) {
      ctx.fillStyle = "#86efac";
      ctx.font = "600 18px Georgia, serif";
      ctx.fillText("Observatory Calibrated! Level 1 Complete", width / 2, height * 0.24);
    }

    ctx.restore();
  }
}
