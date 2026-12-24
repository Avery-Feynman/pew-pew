// Procedural Web Audio Synthesizer — John Wick Club Synthwave + Punchy Gun Foley!

import { VOICE_READY, VOICE_BY_LINE, voiceUrl } from './voice.js';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.musicFilter = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.step = 0;
    this.bulletTimeAmount = 0;
    this.noiseBuffer = null;
    this.voices = {};
    this.voiceData = {};
    this.voiceLast = {};
    this.voiceWaiting = null;
    this.voiceSource = null;
  }

  init() {
    if (this.ctx) {
      // iOS parks audio as 'interrupted' after a call or app switch, not just 'suspended'
      if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.85;
    this.master.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.9 : 0;
    this.sfxGain.connect(this.master);

    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 2200;
    this.musicFilter.Q.value = 1.6;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicEnabled ? 0.24 : 0;
    this.musicFilter.connect(this.musicGain);
    this.musicGain.connect(this.master);

    // Pre-build 1 second of white noise for crisp gun transients & explosions
    const len = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, len, len);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.loadVoices();
  }

  // ---------- Indaun's recorded voice ----------
  // Download quietly once the page is up; decoding has to wait for the first tap
  prefetchVoices() {
    for (const id of VOICE_READY) {
      this.voiceData[id] = fetch(voiceUrl(id))
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null); // a missing clip just stays silent
    }
  }

  loadVoices() {
    if (!Object.keys(this.voiceData).length) this.prefetchVoices();
    for (const id of VOICE_READY) {
      this.voiceData[id]
        .then(data => data && new Promise((ok, no) => this.ctx.decodeAudioData(data, ok, no)))
        .then(buf => {
          if (!buf) return;
          this.voices[id] = buf;
          const w = this.voiceWaiting;
          if (w && VOICE_BY_LINE[w.line] === id) {
            this.voiceWaiting = null;
            if (performance.now() - w.at < 900) this.playVoice(w.line, true);
          }
        })
        .catch(() => {});
    }
  }

  // Plays the clip that belongs to an on-screen line. Never talks over itself unless forced,
  // and never repeats the same clip within a few seconds.
  playVoice(line, force = false) {
    const id = VOICE_BY_LINE[line];
    if (!id || !this.sfxEnabled || !this.ctx) return;
    const at = performance.now();
    const buf = this.voices[id];
    if (!buf) {
      if (force || !this.voiceWaiting) this.voiceWaiting = { line, at };
      return;
    }
    if (!force && (this.voiceSource || at - (this.voiceLast[id] || -1e9) < 9000)) return;
    if (this.voiceSource) this.voiceSource.stop();
    this.voiceLast[id] = at;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = this.bulletTimeAmount ? 0.82 : 1;
    const g = this.ctx.createGain();
    g.gain.value = 1.25;
    src.connect(g);
    g.connect(this.sfxGain);
    src.onended = () => {
      if (this.voiceSource !== src) return;
      this.voiceSource = null;
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.24 : 0, this.ctx.currentTime, 0.15);
    };
    this.voiceSource = src;
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.1 : 0, this.ctx.currentTime, 0.04); // duck the music
    src.start();
  }

  // Rooftop gust: a slow swell of filtered noise
  playWind(seconds) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(260, now);
    bp.frequency.linearRampToValueAtTime(720, now + seconds * 0.4);
    bp.frequency.linearRampToValueAtTime(240, now + seconds);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.3, now + seconds * 0.3);
    g.gain.linearRampToValueAtTime(0.0001, now + seconds);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + seconds + 0.05);
  }

  // Lights dying or coming back
  playPower(on) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(on ? 50 : 170, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 170 : 28, now + 0.5);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  setSfxEnabled(on) {
    this.sfxEnabled = on;
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.02);
  }

  setMusicEnabled(on) {
    this.musicEnabled = on;
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(on ? 0.24 : 0, this.ctx.currentTime, 0.05);
  }

  setBulletTime(active) {
    this.bulletTimeAmount = active ? 1 : 0;
    if (!this.ctx || !this.musicFilter) return;
    const targetFreq = active ? 360 : 2400;
    this.musicFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
  }

  startMusic() {
    this.init();
    if (this.musicTimer) return;
    // Driving 126 BPM John Wick "Red Circle" dark club bassline (E minor / Phrygian)
    const bassNotes = [41.2, 41.2, 49.0, 41.2, 55.0, 41.2, 49.0, 43.65, 41.2, 41.2, 49.0, 61.74, 55.0, 49.0, 46.25, 43.65];
    const leadNotes = [329.63, 0, 392.0, 0, 440.0, 392.0, 329.63, 0, 329.63, 0, 493.88, 0, 440.0, 392.0, 349.23, 329.63];

    const tick = () => {
      if (!this.ctx || !this.musicEnabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const s = this.step % 16;
      const slow = this.bulletTimeAmount > 0.5;
      const pitchMul = slow ? 0.78 : 1.0;

      // Kick drum on 0, 4, 8, 12
      if (s % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125 * pitchMul, now);
        osc.frequency.exponentialRampToValueAtTime(34 * pitchMul, now + 0.12);
        g.gain.setValueAtTime(0.65, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(this.musicFilter);
        osc.start(now);
        osc.stop(now + 0.17);
      }

      // Crisp snare/clap on 4, 12
      if (s === 4 || s === 12) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.musicFilter);
        src.start(now);
        src.stop(now + 0.1);
      }

      // Driving sawtooth club bass
      const bn = bassNotes[s];
      if (bn) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bn * 2 * pitchMul, now);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(g);
        g.connect(this.musicFilter);
        osc.start(now);
        osc.stop(now + 0.12);
      }

      // Subtle neon arpeggio pulse every second bar
      const ln = leadNotes[s];
      if (ln && (Math.floor(this.step / 16) % 2 === 1)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(ln * pitchMul, now);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g);
        g.connect(this.musicFilter);
        osc.start(now);
        osc.stop(now + 0.15);
      }

      this.step++;
    };

    this.musicTimer = setInterval(tick, 119); // ~126 BPM 16th notes
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playShot(weaponId = 'pistol') {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const rate = this.bulletTimeAmount ? 0.65 : 1.0;

    if (weaponId === 'dart') {
      // Comical tactical THWOCK-PEW suction dart launcher!
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520 * rate, now);
      osc.frequency.exponentialRampToValueAtTime(140 * rate, now + 0.09);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.11);
      return;
    }

    // Noise burst (gunpowder crack)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = weaponId === 'shotgun' ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(
      weaponId === 'shotgun' ? 950 : weaponId === 'smg' ? 1900 : 1400,
      now
    );

    const ng = this.ctx.createGain();
    const dur = weaponId === 'shotgun' ? 0.22 : weaponId === 'smg' ? 0.075 : 0.11;
    const vol = weaponId === 'shotgun' ? 0.62 : weaponId === 'smg' ? 0.34 : 0.45;
    ng.gain.setValueAtTime(vol, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.02);

    // Sub-punch transient
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    const startF = weaponId === 'shotgun' ? 160 : weaponId === 'smg' ? 250 : 210;
    osc.frequency.setValueAtTime(startF * rate, now);
    osc.frequency.exponentialRampToValueAtTime(38 * rate, now + dur);
    og.gain.setValueAtTime(vol * 0.85, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(og);
    og.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playHit(isCrit = false) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isCrit ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isCrit ? 980 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(isCrit ? 420 : 110, now + 0.06);
    g.gain.setValueAtTime(isCrit ? 0.25 : 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playKill(combo = 1) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const base = 340 + Math.min(combo, 12) * 42;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.11);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playTakedown() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    // Heavy kinetic punch + dramatic bass slam
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.24);
    g.gain.setValueAtTime(0.65, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.27);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.38, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    src.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.11);
  }

  // ---------- Komiks cut-ins ----------
  noiseSweep(from, to, secs, vol, type = 'bandpass', at = 0) {
    const now = this.ctx.currentTime + at;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(from, now);
    f.frequency.exponentialRampToValueAtTime(to, now + secs);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + secs);
    src.connect(f); f.connect(g); g.connect(this.sfxGain);
    src.start(now); src.stop(now + secs + 0.02);
  }

  tone(type, from, to, secs, vol, at = 0) {
    const now = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + secs);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + secs);
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(now); osc.stop(now + secs + 0.02);
  }

  komiks(kind, n = 0) {
    if (kind === 'silence' || kind === 'music') { // the music drops out for the finisher
      if (this.ctx) this.musicGain.gain.setTargetAtTime(kind === 'music' && this.musicEnabled ? 0.24 : 0, this.ctx.currentTime, 0.03);
      return;
    }
    if (!this.sfxEnabled) return;
    this.init();
    if (kind === 'panel') { this.noiseSweep(700, 4200, 0.16, 0.5); this.tone('sine', 150, 42, 0.3, 0.6, 0.1); }
    if (kind === 'boss') { // low brass stab
      for (const [f, v] of [[55, 0.34], [82.4, 0.24], [110, 0.16], [116.5, 0.12]]) this.tone('sawtooth', f, f * 0.97, 1.0, v);
      this.tone('sine', 110, 26, 0.7, 0.8); this.noiseSweep(2600, 200, 0.3, 0.45);
    }
    if (kind === 'thump') { this.tone('sine', 170 - n * 8, 48, 0.13, 0.6); this.noiseSweep(1800, 500, 0.05, 0.28); }
    if (kind === 'stamp') { this.tone('sine', 120, 30, 0.35, 0.8); this.noiseSweep(3000, 300, 0.12, 0.5); }
    if (kind === 'mark') { this.tone('square', 620 * Math.pow(1.122, n * 2), 640 * Math.pow(1.122, n * 2), 0.07, 0.13); this.tone('triangle', 1240 * Math.pow(1.122, n * 2), 1240, 0.1, 0.12, 0.03); }
    if (kind === 'eyes') { this.tone('sine', 3100, 2900, 0.5, 0.16); this.tone('sine', 4650, 4500, 0.35, 0.08); this.tone('sine', 95, 38, 0.5, 0.75); }
    if (kind === 'slash') { this.noiseSweep(5200, 1500, 0.1, 0.42, 'highpass'); this.tone('triangle', 900 + n * 90, 240, 0.09, 0.16); }
    if (kind === 'drop') { this.playExplosion(); this.tone('sine', 120, 28, 0.55, 0.85); this.noiseSweep(3200, 300, 0.22, 0.5); }
  }

  playExplosion() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(750, now);
    lp.frequency.exponentialRampToValueAtTime(90, now + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.7, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.46);
  }

  playDodge() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(600, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.17);
  }

  playBulletTimeToggle(entering) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(entering ? 260 : 85, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 52 : 290, now + 0.25);
    g.gain.setValueAtTime(0.4, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playReload(perfect = false) {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const freqs = perfect ? [660, 990, 1320] : [420, 560];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = perfect ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      g.gain.setValueAtTime(perfect ? 0.26 : 0.12, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.12);
    });
  }

  playDryClick() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playHurt() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playGlassShatter() {
    if (!this.sfxEnabled) return;
    this.init();
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2200 + Math.random() * 2800, now + i * 0.02);
      g.gain.setValueAtTime(0.12, now + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.02 + 0.08);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + i * 0.02);
      osc.stop(now + i * 0.02 + 0.09);
    }
  }
}

export const sound = new SoundEngine();
window.addEventListener('load', () => setTimeout(() => sound.prefetchVoices(), 300));
