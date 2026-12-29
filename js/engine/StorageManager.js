const STORAGE_KEY = "g1101_orrery_save_v1";

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  completedLevels: [],
  bestScore: 0,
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
      return {
        unlockedLevel: Math.max(1, Math.min(4, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        bestScore: Math.max(0, Number(parsed.bestScore) || 0),
        settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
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
