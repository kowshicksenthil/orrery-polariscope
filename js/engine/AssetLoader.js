/**
 * Promise-based asset loader for images, JSON data, and audio.
 */
export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.json = new Map();
    this.audio = new Map();
    this.total = 0;
    this.loaded = 0;
  }

  /**
   * @param {{ images?: Record<string, string>, json?: Record<string, string>, audio?: Record<string, string> }} manifest
   * @param {(progress: number) => void} [onProgress]
   */
  async loadAll(manifest = {}, onProgress = null) {
    const tasks = [];

    const imageEntries = Object.entries(manifest.images || {});
    const jsonEntries = Object.entries(manifest.json || {});
    const audioEntries = Object.entries(manifest.audio || {});

    this.total = imageEntries.length + jsonEntries.length + audioEntries.length;
    this.loaded = 0;

    if (this.total === 0) {
      if (onProgress) onProgress(1);
      return;
    }

    const report = () => {
      this.loaded += 1;
      if (onProgress) onProgress(this.loaded / this.total);
    };

    for (const [key, src] of imageEntries) {
      tasks.push(
        this._loadImage(src)
          .then((img) => this.images.set(key, img))
          .finally(report)
      );
    }

    for (const [key, src] of jsonEntries) {
      tasks.push(
        fetch(src)
          .then((res) => {
            if (!res.ok) throw new Error(`Failed to load JSON: ${src}`);
            return res.json();
          })
          .then((data) => this.json.set(key, data))
          .finally(report)
      );
    }

    for (const [key, src] of audioEntries) {
      tasks.push(
        this._loadAudio(src)
          .then((aud) => this.audio.set(key, aud))
          .finally(report)
      );
    }

    await Promise.all(tasks);
  }

  _loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  _loadAudio(src) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.oncanplaythrough = () => resolve(audio);
      audio.onerror = () => reject(new Error(`Failed to load audio: ${src}`));
      audio.src = src;
    });
  }
}
