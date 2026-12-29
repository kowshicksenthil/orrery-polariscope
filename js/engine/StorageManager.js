const STORAGE_KEY = "g1101_orrery_save_v1";

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  completedLevels: [],
  bestScore: 0,
  appearance: {
    design: "brass",
    bodyColor: "#d4a84f"
  },
  settings: {
    sfx: true,
    music: true,
    showFps: false,
    volume: 0.6
  }
};

/**
 * Manages persistent progress (unlocked/completed levels, best score, settings) in localStorage.
 */
export class StorageManager {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      const savedAppearance = parsed.appearance || {};
      const savedSettings = parsed.settings || {};
      const savedVolume = Number(savedSettings.volume ?? DEFAULT_SAVE.settings.volume);
      return {
        unlockedLevel: Math.max(1, Math.min(4, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels)
          ? [...new Set(parsed.completedLevels.map(Number).filter((level) => level >= 1 && level <= 4))]
          : [],
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        appearance: {
          design: ["brass", "comet", "moon"].includes(savedAppearance.design)
            ? savedAppearance.design
            : DEFAULT_SAVE.appearance.design,
          bodyColor: /^#[0-9a-f]{6}$/i.test(savedAppearance.bodyColor || "")
            ? savedAppearance.bodyColor
            : DEFAULT_SAVE.appearance.bodyColor
        },
        settings: {
          sfx: typeof savedSettings.sfx === "boolean" ? savedSettings.sfx : DEFAULT_SAVE.settings.sfx,
          music: typeof savedSettings.music === "boolean" ? savedSettings.music : DEFAULT_SAVE.settings.music,
          showFps: typeof savedSettings.showFps === "boolean" ? savedSettings.showFps : DEFAULT_SAVE.settings.showFps,
          volume: Number.isFinite(savedVolume)
            ? Math.max(0, Math.min(1, savedVolume))
            : DEFAULT_SAVE.settings.volume
        }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  static save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  static reset() {
    const fresh = structuredClone(DEFAULT_SAVE);
    this.save(fresh);
    return fresh;
  }
}
