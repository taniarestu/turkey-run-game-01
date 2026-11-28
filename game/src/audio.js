// audio.js — all sound is synthesized with the WebAudio API in this file.
// No audio files are downloaded or shipped: every note, drum and effect is
// an oscillator or a noise buffer built at run time. Mute lives here too.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicOn = false;
    this.stage = 0;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
  }

  /** Create the context on a user gesture (browsers block audio before one). */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.32;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.master);
      return true;
    } catch {
      return false;
    }
  }

  get running() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  /** One oscillator note with a fast attack and an exponential decay. */
  tone({ freq = 440, freqEnd = null, type = 'triangle', dur = 0.15, vol = 0.5, when = 0, dest = null }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(dest || this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Filtered white noise: whooshes, thuds, hats. */
  noise({ dur = 0.2, vol = 0.4, freq = 1200, type = 'bandpass', when = 0, sweepTo = null }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t0);
    if (sweepTo !== null) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  // ---- SFX (each is one small, named gesture) ----
  sfxJump() {
    this.tone({ freq: 280, freqEnd: 620, type: 'sine', dur: 0.16, vol: 0.45 });
  }
  sfxSlide() {
    this.noise({ dur: 0.18, vol: 0.25, freq: 900, sweepTo: 300 });
  }
  sfxCorn() {
    this.tone({ freq: 880, type: 'sine', dur: 0.09, vol: 0.4 });
    this.tone({ freq: 1318, type: 'sine', dur: 0.12, vol: 0.35, when: 0.06 });
  }
  sfxNearMiss() {
    this.noise({ dur: 0.22, vol: 0.4, freq: 2400, sweepTo: 500 });
    this.tone({ freq: 520, freqEnd: 780, type: 'triangle', dur: 0.12, vol: 0.3 });
  }
  sfxHit() {
    this.tone({ freq: 180, freqEnd: 60, type: 'sawtooth', dur: 0.3, vol: 0.5 });
    this.noise({ dur: 0.25, vol: 0.5, freq: 300, type: 'lowpass' });
  }
  sfxGobble() {
    // Three quick descending clucks: the turkey's own voice.
    [520, 430, 350].forEach((f, i) => {
      this.tone({ freq: f, freqEnd: f * 0.8, type: 'square', dur: 0.09, vol: 0.22, when: i * 0.09 });
    });
  }
  sfxSpotted() {
    // Dissonant sting when the farmer spots the turkey.
    this.tone({ freq: 233, type: 'sawtooth', dur: 0.35, vol: 0.35 });
    this.tone({ freq: 247, type: 'sawtooth', dur: 0.35, vol: 0.35 });
    this.tone({ freq: 466, type: 'square', dur: 0.2, vol: 0.2, when: 0.02 });
  }
  sfxCaught() {
    [392, 330, 262, 196].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.4, when: i * 0.16 });
    });
  }
  sfxVictory() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.4, when: i * 0.13 });
    });
  }
  sfxClick() {
    this.tone({ freq: 700, type: 'sine', dur: 0.06, vol: 0.3 });
  }
  sfxStage() {
    this.tone({ freq: 523, type: 'triangle', dur: 0.12, vol: 0.35 });
    this.tone({ freq: 784, type: 'triangle', dur: 0.18, vol: 0.35, when: 0.1 });
  }
  sfxHide() {
    this.noise({ dur: 0.3, vol: 0.2, freq: 600, sweepTo: 200 });
  }

  // ---- Music: a cheerful-tense banjo-ish loop, scheduled step by step. ----
  startMusic(stage = 0) {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this.stage = stage;
    this.musicStep = 0;
    this.scheduleMusic();
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setStage(stage) {
    this.stage = stage;
  }

  scheduleMusic() {
    if (!this.musicOn || !this.ctx) return;
    const bpm = [132, 142, 154][this.stage] || 132;
    const stepDur = 60 / bpm / 2; // eighth notes
    this.playMusicStep(this.musicStep, stepDur);
    this.musicStep = (this.musicStep + 1) % 64;
    this.musicTimer = setTimeout(() => this.scheduleMusic(), stepDur * 1000);
  }

  playMusicStep(step, stepDur) {
    if (this.muted || !this.ctx) return;
    // Pluck melody (banjo-ish triangle with a quick decay) over a I–vi–IV–V loop.
    const roots = [262, 220, 175, 196]; // C, A, F, G (Hz, low octave)
    const bar = Math.floor(step / 8) % 4;
    const root = roots[bar];
    const melody = [1, 1.5, 2, 1.5, 1.25, 2, 1.5, 1];
    const m = melody[step % 8];
    const pluck = root * 2 * m;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pluck, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + stepDur * 1.8);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t0);
    osc.stop(t0 + stepDur * 2);
    // Bass on beats 1 and 3.
    if (step % 4 === 0) {
      const b = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      b.type = 'sine';
      b.frequency.setValueAtTime(root / 2, t0);
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.3, t0 + 0.01);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + stepDur * 3);
      b.connect(bg);
      bg.connect(this.musicGain);
      b.start(t0);
      b.stop(t0 + stepDur * 3.2);
    }
    // Hat tick on off-beats.
    if (step % 2 === 1) {
      const len = Math.floor(this.ctx.sampleRate * 0.03);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 6000;
      const g = this.ctx.createGain();
      g.gain.value = 0.08;
      src.connect(f);
      f.connect(g);
      g.connect(this.musicGain);
      src.start(t0);
    }
  }
}
