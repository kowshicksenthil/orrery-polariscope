/**
 * Manages navigation between Main Menu, Tutorial, Settings, Exit, and Playing states.
 */
export class MenuManager {
  /**
   * @param {{
   *   onPlay: () => void,
   *   onReturnToMenu: () => void,
   *   onSettingsChange: (settings: { sfx: boolean, music: boolean, showFps: boolean }) => void,
   *   onTutorialToggle?: (active: boolean) => void,
   *   onPauseToggle?: () => void,
   *   onRestart?: () => void
   * }} callbacks
   */
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.currentScreen = "menu";

    this.screens = {
      menu: document.getElementById("screen-menu"),
      tutorial: document.getElementById("screen-tutorial"),
      levels: document.getElementById("screen-levels"),
      customize: document.getElementById("screen-customize"),
      settings: document.getElementById("screen-settings"),
      exit: document.getElementById("screen-exit"),
      complete: document.getElementById("screen-complete"),
      gameover: document.getElementById("screen-gameover"),
      victory: document.getElementById("screen-victory")
    };
    this.hudPlaying = document.getElementById("hud-playing");
    this.touchControls = document.getElementById("touch-controls");

    this.optSfx = document.getElementById("opt-sfx");
    this.optMusic = document.getElementById("opt-music");
    this.optFps = document.getElementById("opt-fps");
    this.optVolume = document.getElementById("opt-volume");
    this.levelButtons = [...document.querySelectorAll(".level-choice")];
    this.appearance = { design: "brass", bodyColor: "#d4a84f" };
    this.designSelect = document.getElementById("character-design");
    this.colorInput = document.getElementById("character-color");
    this.previewCanvas = document.getElementById("avatar-preview");

    this._bindEvents();
    this.syncSettings = (settings) => {
      if (this.optSfx) this.optSfx.checked = Boolean(settings.sfx);
      if (this.optMusic) this.optMusic.checked = Boolean(settings.music);
      if (this.optFps) this.optFps.checked = Boolean(settings.showFps);
      if (this.optVolume) this.optVolume.value = String(Math.round((settings.volume ?? 0.6) * 100));
    };
  }

  _bindEvents() {
    document.getElementById("btn-play")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onPlay();
    });

    document.getElementById("btn-tutorial")?.addEventListener("click", () => {
      this.showScreen("tutorial");
    });

    document.getElementById("btn-settings")?.addEventListener("click", () => {
      this.showScreen("settings");
    });

    document.getElementById("btn-level-select")?.addEventListener("click", () => {
      this.showScreen("levels");
    });
    document.getElementById("btn-levels-back")?.addEventListener("click", () => {
      this.showScreen("menu");
    });
    this.levelButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) return;
        const level = Number(button.dataset.level);
        this.showScreen("playing");
        this.callbacks.onSelectLevel?.(level);
      });
    });

    document.getElementById("btn-customize")?.addEventListener("click", () => {
      this.showScreen("customize");
    });
    document.getElementById("btn-customize-back")?.addEventListener("click", () => {
      this.showScreen("menu");
    });
    document.getElementById("btn-customize-save")?.addEventListener("click", () => {
      this.appearance = this._readAppearance();
      this.callbacks.onAppearanceChange?.({ ...this.appearance });
      this._renderAvatarPreview();
      const status = document.getElementById("customize-status");
      if (status) status.textContent = "Appearance saved to this browser.";
    });
    this.designSelect?.addEventListener("change", () => this._renderAvatarPreview());
    this.colorInput?.addEventListener("input", () => this._renderAvatarPreview());

    document.getElementById("btn-exit")?.addEventListener("click", () => {
      this.showScreen("exit");
    });

    document.getElementById("btn-tutorial-back")?.addEventListener("click", () => {
      this.showScreen("menu");
    });

    document.getElementById("btn-tutorial-skip")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onPlay();
    });

    document.getElementById("btn-tutorial-start")?.addEventListener("click", () => {
      this.showScreen("tutorial");
      this.callbacks.onTutorialRestart?.();
    });

    document.getElementById("btn-settings-back")?.addEventListener("click", () => {
      this.showScreen("menu");
    });

    document.getElementById("btn-reset-progress")?.addEventListener("click", () => {
      if (window.confirm("Reset all unlocked levels, completed levels, and best scores?")) {
        this.callbacks.onResetProgress?.();
      }
    });

    document.getElementById("btn-exit-return")?.addEventListener("click", () => {
      this.showScreen("menu");
    });

    document.getElementById("btn-hud-menu")?.addEventListener("click", () => {
      this.showScreen("menu");
      this.callbacks.onReturnToMenu();
    });

    document.getElementById("btn-hud-pause")?.addEventListener("click", () => {
      this.callbacks.onPauseToggle?.();
    });

    document.getElementById("btn-hud-restart")?.addEventListener("click", () => {
      this.callbacks.onRestart?.();
    });

    document.getElementById("btn-replay-level")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onRestart?.();
    });

    document.getElementById("btn-next-level")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onNextLevel?.();
    });

    document.getElementById("btn-gameover-menu")?.addEventListener("click", () => {
      this.showScreen("menu");
      this.callbacks.onReturnToMenu();
    });

    document.getElementById("btn-gameover-restart")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onRestart?.();
    });

    document.getElementById("btn-victory-menu")?.addEventListener("click", () => {
      this.showScreen("menu");
      this.callbacks.onReturnToMenu();
    });

    document.getElementById("btn-victory-replay")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onPlayAgain?.();
    });

    const emitSettings = () => {
      this.callbacks.onSettingsChange({
        sfx: Boolean(this.optSfx?.checked),
        music: Boolean(this.optMusic?.checked),
        showFps: Boolean(this.optFps?.checked),
        volume: Number(this.optVolume?.value ?? 60) / 100
      });
    };

    this.optSfx?.addEventListener("change", emitSettings);
    this.optMusic?.addEventListener("change", emitSettings);
    this.optFps?.addEventListener("change", emitSettings);
    this.optVolume?.addEventListener("input", emitSettings);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.currentScreen !== "menu") {
        this.showScreen("menu");
        this.callbacks.onReturnToMenu();
      } else if (this.currentScreen === "playing") {
        if (e.code === "KeyP") this.callbacks.onPauseToggle?.();
        if (e.code === "KeyR") this.callbacks.onRestart?.();
      }
    });

    document.querySelectorAll("[data-key]").forEach((button) => {
      const code = button.getAttribute("data-key");
      if (!code) return;
      const press = (e) => {
        e.preventDefault?.();
        button.classList.add("active");
        window.dispatchEvent(new CustomEvent("game-touch-key", {
          detail: { code, down: true }
        }));
      };
      const release = (e) => {
        e.preventDefault?.();
        button.classList.remove("active");
        window.dispatchEvent(new CustomEvent("game-touch-key", {
          detail: { code, down: false }
        }));
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    });
  }

  setProgress(unlockedLevel, completedLevels = []) {
    const completed = new Set(completedLevels.map(Number));
    for (const button of this.levelButtons) {
      const level = Number(button.dataset.level);
      if (!button.dataset.title) button.dataset.title = button.textContent;
      const locked = level > unlockedLevel;
      button.disabled = locked;
      button.classList.toggle("completed", completed.has(level));
      button.textContent = `${button.dataset.title}${completed.has(level) ? " · Completed" : locked ? " · Locked" : ""}`;
    }
  }

  syncAppearance(appearance = {}) {
    this.appearance = {
      design: ["brass", "comet", "moon"].includes(appearance.design)
        ? appearance.design
        : "brass",
      bodyColor: /^#[0-9a-f]{6}$/i.test(appearance.bodyColor || "")
        ? appearance.bodyColor
        : "#d4a84f"
    };
    if (this.designSelect) this.designSelect.value = this.appearance.design;
    if (this.colorInput) this.colorInput.value = this.appearance.bodyColor;
    this._renderAvatarPreview();
  }

  _readAppearance() {
    return {
      design: ["brass", "comet", "moon"].includes(this.designSelect?.value)
        ? this.designSelect.value
        : "brass",
      bodyColor: /^#[0-9a-f]{6}$/i.test(this.colorInput?.value || "")
        ? this.colorInput.value
        : "#d4a84f"
    };
  }

  _renderAvatarPreview() {
    const ctx = this.previewCanvas?.getContext("2d");
    if (!ctx) return;
    const { width, height } = this.previewCanvas;
    const appearance = this._readAppearance();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0c1424";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = appearance.bodyColor;
    ctx.strokeStyle = "#fff3c4";
    ctx.lineWidth = 3;
    if (appearance.design === "moon") {
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      if (appearance.design === "comet") {
        ctx.moveTo(width / 2, 30);
        ctx.lineTo(width / 2 + 25, 50);
        ctx.lineTo(width / 2 + 21, 112);
        ctx.lineTo(width / 2 - 21, 112);
        ctx.lineTo(width / 2 - 25, 50);
      } else {
        ctx.roundRect(width / 2 - 23, 28, 46, 104, 10);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#7ec8e3";
    ctx.beginPath();
    ctx.arc(width / 2 + 8, height / 2 - 28, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(width / 2, height / 2 + 17, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * @param {"menu" | "tutorial" | "levels" | "customize" | "settings" | "exit" | "playing" | "complete" | "gameover" | "victory"} name
   */
  showScreen(name) {
    this.currentScreen = name;

    for (const [key, el] of Object.entries(this.screens)) {
      if (!el) continue;
      el.classList.toggle("active", key === name);
    }

    if (this.hudPlaying) {
      this.hudPlaying.classList.toggle("hidden", name !== "playing");
    }
    if (this.touchControls) {
      this.touchControls.classList.toggle("hidden", name !== "playing");
      this.touchControls.classList.toggle("visible", name === "playing");
    }

    if (this.callbacks.onTutorialToggle) {
      this.callbacks.onTutorialToggle(name === "tutorial");
    }
  }
}
