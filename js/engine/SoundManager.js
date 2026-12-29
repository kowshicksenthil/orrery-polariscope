/**
 * Procedural Web Audio synthesizer for brass mechanism, bridge activation,
 * tile cracking, and level completion effects with volume control.
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.6;
  }

  _ensureContext() {
    if (!this.enabled) return null;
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

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0));
  }

  _tone(freq, duration, type = "sine", gainScale = 0.2) {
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

  playLevelComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => this._tone(n, 0.35, "triangle", 0.18), idx * 90);
    });
  }
}
