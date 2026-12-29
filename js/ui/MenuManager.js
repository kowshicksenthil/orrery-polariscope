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
      settings: document.getElementById("screen-settings"),
      exit: document.getElementById("screen-exit"),
      complete: document.getElementById("screen-complete"),
      gameover: document.getElementById("screen-gameover"),
      victory: document.getElementById("screen-victory")
    };
    this.hudPlaying = document.getElementById("hud-playing");

    this.optSfx = document.getElementById("opt-sfx");
    this.optMusic = document.getElementById("opt-music");
    this.optFps = document.getElementById("opt-fps");
    this.optVolume = document.getElementById("opt-volume");

    this._bindEvents();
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

    document.getElementById("btn-exit")?.addEventListener("click", () => {
      this.showScreen("exit");
    });

    document.getElementById("btn-tutorial-back")?.addEventListener("click", () => {
      this.showScreen("menu");
    });

    document.getElementById("btn-tutorial-start")?.addEventListener("click", () => {
      this.showScreen("playing");
      this.callbacks.onPlay();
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
  }

  /**
   * @param {"menu" | "tutorial" | "settings" | "exit" | "playing"} name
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

    if (this.callbacks.onTutorialToggle) {
      this.callbacks.onTutorialToggle(name === "tutorial");
    }
  }
}
