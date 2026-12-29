/**
 * Interactive Tutorial controller with live 2D canvas demonstrations
 * for Polariscope Rotating, Stress Line Bridges, Retrograde Planetary Arms,
 * Unstable Tiles (2s crumble timer), and Keyboard & Mouse Controls.
 */
export class TutorialManager {
  constructor() {
    this.canvas = document.getElementById("tutorial-canvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.active = false;
    this.topic = "polariscope";
    this.elapsed = 0;
    this._rafId = null;
    this._lastTime = 0;

    // Interactive state for demos
    this.polarAngle = 0.35; // radians
    this.tileState = "solid"; // "solid" | "crumbling" | "crumbled"
    this.tileTimer = 2.0;
    this.tileRespawn = 0;

    this.topics = {
      polariscope: {
        title: "Polariscope Rotating",
        desc: "Rotate the brass analyzer ring using Q / E, Mouse Wheel, dragging, or clicking the dial. Press E beside a console to snap to that chamber's target angle."
      },
      bridges: {
        title: "Stress Line Bridges",
        desc: "Stress-line bridges appear as faint dashed vectors until your polariscope angle matches their stress axis, locking them into solid brass."
      },
      retrograde: {
        title: "Retrograde Planetary Arms",
        desc: "Planetary arms orbit the central sun and periodically reverse into retrograde motion. Click a moving arm-carriage to reverse its direction and control your crossing."
      },
      unstable: {
        title: "Unstable Tiles & 2s Crumble",
        desc: "Amber-cracked tiles fracture the moment you step on them. You have 2.0 seconds before they crumble away; they reform shortly after."
      },
      controls: {
        title: "Keyboard & Mouse Controls",
        desc: "Move: A / D or ← / →  •  Jump: Space / W / ↑  •  Rotate: Q / E, Mouse Wheel, Drag, or click the dial  •  E at a console: align  •  Click an arm: reverse it  •  P: Pause  •  R: Restart  •  Esc: Menu"
      }
    };

    this._bindEvents();
  }

  _bindEvents() {
    const tabs = document.querySelectorAll(".tut-tab");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextTopic = tab.getAttribute("data-topic");
        if (nextTopic && this.topics[nextTopic]) {
          this.setTopic(nextTopic);
        }
      });
    });

    if (this.canvas) {
      this.canvas.addEventListener("wheel", (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.polarAngle += e.deltaY * 0.003;
      }, { passive: false });

      this.canvas.addEventListener("click", () => {
        if (!this.active) return;
        if (this.topic === "unstable" && this.tileState === "solid") {
          this.tileState = "crumbling";
          this.tileTimer = 2.0;
        } else if (this.topic === "polariscope" || this.topic === "bridges") {
          this.polarAngle += Math.PI / 6;
        }
      });
    }

    window.addEventListener("keydown", (e) => {
      if (!this.active) return;
      if (e.key === "q" || e.key === "Q") this.polarAngle -= 0.15;
      if (e.key === "e" || e.key === "E") this.polarAngle += 0.15;
    });
  }

  setTopic(topic) {
    this.topic = topic;
    document.querySelectorAll(".tut-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-topic") === topic);
    });

    const titleEl = document.getElementById("tut-topic-title");
    const descEl = document.getElementById("tut-topic-desc");
    if (titleEl) titleEl.textContent = this.topics[topic].title;
    if (descEl) descEl.textContent = this.topics[topic].desc;

    if (topic === "bridges") {
      this.polarAngle = 0.2;
    } else if (topic === "unstable") {
      this.tileState = "solid";
      this.tileTimer = 2.0;
    }
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.setTopic(this.topic);
    this._lastTime = performance.now();
    const tick = (now) => {
      if (!this.active) return;
      const dt = Math.min((now - this._lastTime) / 1000, 0.1);
      this._lastTime = now;
      this.update(dt);
      this.render();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  restart() {
    this.elapsed = 0;
    this.polarAngle = 0.35;
    this.tileState = "solid";
    this.tileTimer = 2.0;
    this.tileRespawn = 0;
    this.start();
  }

  stop() {
    this.active = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  update(dt) {
    this.elapsed += dt;

    if (this.topic === "unstable") {
      if (this.tileState === "crumbling") {
        this.tileTimer -= dt;
        if (this.tileTimer <= 0) {
          this.tileTimer = 0;
          this.tileState = "crumbled";
          this.tileRespawn = 1.6;
        }
      } else if (this.tileState === "crumbled") {
        this.tileRespawn -= dt;
        if (this.tileRespawn <= 0) {
          this.tileState = "solid";
          this.tileTimer = 2.0;
        }
      }
    }
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = "#080d1a";
    ctx.fillRect(0, 0, w, h);

    if (this.topic === "polariscope") {
      this._renderPolariscopeDemo(ctx, w, h);
    } else if (this.topic === "bridges") {
      this._renderBridgeDemo(ctx, w, h);
    } else if (this.topic === "retrograde") {
      this._renderRetrogradeDemo(ctx, w, h);
    } else if (this.topic === "unstable") {
      this._renderUnstableDemo(ctx, w, h);
    } else if (this.topic === "controls") {
      this._renderControlsDemo(ctx, w, h);
    }
  }

  _renderPolariscopeDemo(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const r = 56;

    ctx.save();
    ctx.strokeStyle = "#d4a84f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating analyzer line
    const dx = Math.cos(this.polarAngle) * r;
    const dy = Math.sin(this.polarAngle) * r;
    ctx.strokeStyle = "#7ec8e3";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - dx, cy - dy);
    ctx.lineTo(cx + dx, cy + dy);
    ctx.stroke();

    const deg = Math.round(((this.polarAngle * 180) / Math.PI) % 360);
    ctx.fillStyle = "#f5d78e";
    ctx.font = "12px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`Angle: ${(deg + 360) % 360}° (Click / Wheel / Q-E)`, cx, h - 14);
    ctx.restore();
  }

  _renderBridgeDemo(ctx, w, h) {
    const targetAngle = Math.PI / 4; // 45 deg
    const diff = Math.abs(Math.sin(this.polarAngle - targetAngle));
    const aligned = diff < 0.22;

    ctx.save();
    // Left & right ledges
    ctx.fillStyle = "#3b2e18";
    ctx.fillRect(24, h / 2 + 12, 80, 18);
    ctx.fillRect(w - 104, h / 2 + 12, 80, 18);

    // Stress-line bridge
    ctx.strokeStyle = aligned ? "#f5d78e" : "rgba(126, 200, 227, 0.45)";
    ctx.lineWidth = aligned ? 6 : 2;
    ctx.setLineDash(aligned ? [] : [8, 8]);
    ctx.beginPath();
    ctx.moveTo(104, h / 2 + 15);
    ctx.lineTo(w - 104, h / 2 + 15);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = aligned ? "#86efac" : "#b8aa88";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      aligned ? "ALIGNED: Stress-Line Bridge Solid!" : "MISALIGNED: Rotate (Q/E or Click) to 45°",
      w / 2,
      h - 14
    );
    ctx.restore();
  }

  _renderRetrogradeDemo(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2 - 6;
    const r = 52;
    // Oscillating speed creates retrograde reversal
    const angle = this.elapsed * 1.1 + Math.sin(this.elapsed * 1.2) * 1.4;
    const velocity = 1.1 + 1.68 * Math.cos(this.elapsed * 1.2);
    const isRetrograde = velocity < 0;

    ctx.save();
    ctx.strokeStyle = "rgba(212, 168, 79, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;

    // Brass arm
    ctx.strokeStyle = "#d4a84f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = isRetrograde ? "#f87171" : "#7ec8e3";
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isRetrograde ? "#fca5a5" : "#f5d78e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isRetrograde ? "RETROGRADE MOTION (Reversed)" : "PROGRADE MOTION (Forward)",
      cx,
      h - 14
    );
    ctx.restore();
  }

  _renderUnstableDemo(ctx, w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const tileW = 110;
    const tileH = 26;

    ctx.save();
    const shake = this.tileState === "crumbling" ? (Math.random() - 0.5) * 4 : 0;

    if (this.tileState !== "crumbled") {
      ctx.fillStyle = this.tileState === "crumbling" ? "#b45309" : "#78552b";
      ctx.strokeStyle = "#f5d78e";
      ctx.lineWidth = 2;
      ctx.fillRect(cx - tileW / 2 + shake, cy - tileH / 2, tileW, tileH);
      ctx.strokeRect(cx - tileW / 2 + shake, cy - tileH / 2, tileW, tileH);
    } else {
      ctx.strokeStyle = "rgba(245, 215, 142, 0.25)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(cx - tileW / 2, cy - tileH / 2, tileW, tileH);
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "#f5d78e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    if (this.tileState === "solid") {
      ctx.fillText("Click tile to test 2.0s crumble timer", cx, h - 14);
    } else if (this.tileState === "crumbling") {
      ctx.fillText(`Crumbling in ${this.tileTimer.toFixed(1)}s...`, cx, h - 14);
    } else {
      ctx.fillText("Crumbled! Reforming...", cx, h - 14);
    }
    ctx.restore();
  }

  _renderControlsDemo(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = "#f5d78e";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KEYBOARD:  A / D (Move)  •  Space / W (Jump)  •  Q / E (Rotate)", w / 2, h / 2 - 14);
    ctx.fillStyle = "#7ec8e3";
    ctx.fillText("MOUSE:  Scroll Wheel / Drag (Rotate Polariscope)  •  Esc (Menu)", w / 2, h / 2 + 16);
    ctx.restore();
  }
}
