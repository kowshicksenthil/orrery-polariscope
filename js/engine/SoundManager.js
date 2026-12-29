/**
 * Procedural Web Audio synthesizer for brass mechanism, bridge activation,
 * tile cracking, and level completion effects with volume control.
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicEnabled = true;
    this.volume = 0.6;
    this.musicGain = null;
    this.musicOscillators = [];
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicEnabled) {
      const ctx = this._ensureContext();
      if (!ctx) return;
      if (!this.musicGain) {
        this.musicGain = ctx.createGain();
        this.musicGain.gain.value = 0;
        this.musicGain.connect(ctx.destination);
        for (const [frequency, scale] of [[55, 0.45], [82.41, 0.22], [110, 0.12]]) {
          const osc = ctx.createOscillator();
          const voiceGain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = frequency;
          voiceGain.gain.value = scale;
          osc.connect(voiceGain);
          voiceGain.connect(this.musicGain);
          osc.start();
          this.musicOscillators.push(osc);
        }
      }
      this.musicGain.gain.setTargetAtTime(this.volume * 0.055, ctx.currentTime, 0.4);
    } else if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  setVolume(vol) {
    const value = Number(vol);
    this.volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
    if (this.musicGain && this.ctx && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(this.volume * 0.055, this.ctx.currentTime, 0.15);
    }
  }

  _tone(freq, duration, type = "sine", gainScale = 0.2) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this._ensureContext();
    if (!ctx || this.volume <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(this.volume * gainScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playBrassClick() {
    this._tone(420, 0.06, "triangle", 0.14);
  }

  playBridgeActivate() {
    this._tone(523.25, 0.22, "sine", 0.18);
    setTimeout(() => this._tone(659.25, 0.28, "sine", 0.16), 70);
  }

  playTileCrack() {
    this._tone(130, 0.14, "sawtooth", 0.15);
  }

  playTileWarning() {
    this._tone(660, 0.12, "square", 0.08);
  }

  playJump() {
    this._tone(360, 0.12, "triangle", 0.11);
  }

  playLand() {
    this._tone(180, 0.08, "triangle", 0.08);
  }

  playFall() {
    this._tone(90, 0.45, "sawtooth", 0.16);
  }

  playLevelComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this._tone(n, 0.35, "triangle", 0.18), idx * 90);
    });
  }
}
