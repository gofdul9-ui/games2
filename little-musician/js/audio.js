/* ============================================================
   Little Musician – central Audio Manager
   Separate channels: background music, instruments, SFX and
   Phoebi's own voice. Web Audio synthesis keeps every note
   playable instantly (no sample downloads, no broken files);
   a compressor keeps polyphony gentle with no clipping.
   Music automatically ducks a little while an instrument plays.
   Audio starts only after the first user gesture.
   ============================================================ */
(function () {
  'use strict';

  var MASCOT_URL = 'https://www.myinstants.com/media/sounds/phoebechubby.mp3';
  var SETTINGS_KEY = 'little-musician-settings-v1';
  var MAX_VOICES = 36;

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* Gentle original loops, a different mood per world. 0 = rest. */
  var SCENES = {
    home:     { step: 0.44, style: 'music-box', roots: [48, 43, 45, 41], melody: [72,0,76,79, 81,79,76,74, 72,74,76,79, 84,81,79,76, 74,76,79,81, 79,76,74,72, 76,74,71,72, 74,0,0,0] },
    piano:    { step: 0.38, style: 'piano', roots: [48, 45, 41, 43], melody: [72,76,79,76, 77,81,79,76, 74,79,81,79, 76,74,72,74, 76,79,84,79, 81,79,76,74, 72,74,76,0, 74,0,0,0] },
    drums:    { step: 0.27, style: 'drums', roots: [45, 41, 48, 43], melody: [69,0,72,0, 76,0,72,0, 69,0,74,0, 76,79,76,74, 72,0,74,0, 79,0,76,0, 74,72,69,0, 72,0,0,0], percussion: true },
    xylophone:{ step: 0.34, style: 'mallet', roots: [48, 43, 41, 45], melody: [72,74,76,79, 81,79,76,74, 72,74,76,79, 84,81,79,76, 79,81,84,86, 84,81,79,76, 74,76,79,76, 74,0,72,0] },
    garden:   { step: 0.52, style: 'garden', roots: [43, 48, 41, 45], melody: [67,71,74,71, 76,74,71,67, 69,72,76,74, 71,69,67,69, 72,74,79,76, 74,71,69,71, 67,69,71,0, 72,0,0,0] },
    dance:    { step: 0.24, style: 'party', roots: [48, 41, 43, 48], melody: [72,76,79,84, 81,79,76,79, 77,81,84,81, 79,76,74,76, 72,76,79,84, 86,84,81,79, 81,79,76,74, 72,74,76,0], percussion: true }
  };

  function loadSettings() {
    var s = { volume: 0.85, musicVolume: 0.75, instVolume: 0.9, sfxVolume: 0.9, music: true, sfx: true };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number') s.volume = clamp(p.volume, 0, 1);
        if (typeof p.musicVolume === 'number') s.musicVolume = clamp(p.musicVolume, 0, 1);
        if (typeof p.instVolume === 'number') s.instVolume = clamp(p.instVolume, 0, 1);
        if (typeof p.sfxVolume === 'number') s.sfxVolume = clamp(p.sfxVolume, 0, 1);
        s.music = p.music !== false; s.sfx = p.sfx !== false;
      }
    } catch (e) {}
    return s;
  }

  function AudioManager() {
    this.settings = loadSettings();
    this.ctx = null;
    this.master = null; this.compressor = null;
    this.musicGain = null; this.instGain = null; this.sfxGain = null;
    this.noiseBuffer = null;
    this.activeVoices = 0;
    this.lastPlayed = {};
    this.sceneKey = 'home';
    this.musicTimer = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.ducked = false;
    this.duckTimer = null;
    this.screenPaused = false;
    this.mascotAudio = null;
    this.mascotBroken = false;
    this.lastMascotAt = 0;
    var self = this;
    document.addEventListener('visibilitychange', function () {
      if (!self.ctx) return;
      if (document.hidden) { self.ctx.suspend().catch(function () {}); }
      else if (!self.screenPaused) { self.ctx.resume().catch(function () {}); }
    });
  }

  /* ---------- lifecycle & settings ---------- */

  AudioManager.prototype.ensure = function () {
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.24;
      this.compressor.connect(this.ctx.destination);
      this.master = this.ctx.createGain(); this.master.connect(this.compressor);
      this.musicGain = this.ctx.createGain(); this.musicGain.connect(this.master);
      this.instGain = this.ctx.createGain(); this.instGain.connect(this.master);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
      var len = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var data = this.noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this.screenPaused = false;
      this._applyGains(true);
      this._startScheduler();
    }
    if (this.ctx.state === 'suspended' && !this.screenPaused) this.ctx.resume().catch(function () {});
    return true;
  };

  AudioManager.prototype._musicLevel = function () {
    if (!this.settings.music) return 0;
    return this.settings.musicVolume * 0.5 * (this.ducked ? 0.5 : 1);
  };
  AudioManager.prototype._applyGains = function (immediate) {
    if (!this.ctx) return;
    var t = this.ctx.currentTime;
    var vals = [
      [this.master, this.settings.volume * 0.95],
      [this.musicGain, this._musicLevel()],
      [this.instGain, this.settings.instVolume * 0.9],
      [this.sfxGain, this.settings.sfxVolume * 0.9]
    ];
    for (var i = 0; i < vals.length; i++) {
      if (immediate) vals[i][0].gain.setValueAtTime(vals[i][1], t);
      else vals[i][0].gain.setTargetAtTime(vals[i][1], t, 0.12);
    }
  };

  AudioManager.prototype._save = function () {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (e) {}
  };

  AudioManager.prototype.setVolume = function (channel, v) {
    var s = this.settings;
    if (channel === 'music') s.musicVolume = clamp(v, 0, 1);
    else if (channel === 'instrument') s.instVolume = clamp(v, 0, 1);
    else if (channel === 'sfx') s.sfxVolume = clamp(v, 0, 1);
    else s.volume = clamp(v, 0, 1);
    this._save(); this._applyGains(false);
    if (this.mascotAudio) this.mascotAudio.volume = clamp(s.volume * s.sfxVolume, 0, 1);
  };
  AudioManager.prototype.setMusicEnabled = function (on) { this.settings.music = !!on; this._save(); this._applyGains(false); };
  AudioManager.prototype.setSfxEnabled = function (on) { this.settings.sfx = !!on; this._save(); this._applyGains(false); };

  AudioManager.prototype.setScene = function (key) {
    if (!SCENES[key]) key = 'home';
    this.sceneKey = key;
    this.stepIndex = 0;
    if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.1;
  };

  AudioManager.prototype.pauseAll = function () {
    this.screenPaused = true;
    this._stopScheduler();
    if (this.mascotAudio) { try { this.mascotAudio.pause(); } catch (e) {} }
  };
  AudioManager.prototype.resumeAll = function () {
    this.screenPaused = false;
    if (!this.ensure()) return;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this._startScheduler();
  };

  AudioManager.prototype.duckMusic = function () {
    if (!this.ctx || this.ducked) return;
    this.ducked = true;
    this._applyGains(false);
    var self = this;
    if (this.duckTimer) clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(function () { self.ducked = false; self._applyGains(false); }, 650);
  };

  /* ---------- synth primitives (with a shared voice cap) ---------- */

  AudioManager.prototype._tone = function (o) {
    if (!this.ctx) return;
    var counted = !o.dest || o.dest === this.sfxGain || o.dest === this.instGain;
    if (counted && this.activeVoices >= MAX_VOICES) return;
    var ctx = this.ctx;
    var t = o.when != null ? o.when : ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.freq), t);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd), t + o.dur);
    var g = ctx.createGain();
    var vol = o.vol != null ? o.vol : 0.15;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + (o.attack != null ? o.attack : 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    var head = osc;
    if (o.filterFreq) {
      var f = ctx.createBiquadFilter(); f.type = o.filterType || 'lowpass'; f.frequency.value = o.filterFreq;
      osc.connect(f); head = f;
    }
    head.connect(g); g.connect(o.dest || this.sfxGain);
    if (counted) {
      this.activeVoices++;
      var self = this, done = false;
      var release = function () { if (!done) { done = true; self.activeVoices = Math.max(0, self.activeVoices - 1); } };
      osc.onended = release;
      setTimeout(release, Math.max(60, (o.dur + (o.delay || 0) + 0.25) * 1000));
    }
    osc.start(t); osc.stop(t + o.dur + 0.05);
  };

  AudioManager.prototype._noise = function (o) {
    if (!this.ctx || !this.noiseBuffer) return;
    var counted = !o.dest || o.dest === this.sfxGain || o.dest === this.instGain;
    if (counted && this.activeVoices >= MAX_VOICES) return;
    var ctx = this.ctx;
    var t = o.when != null ? o.when : ctx.currentTime + (o.delay || 0);
    var src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.filterType || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 800, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.freqEnd), t + o.dur);
    f.Q.value = o.q != null ? o.q : 0.9;
    var g = ctx.createGain();
    var vol = o.vol != null ? o.vol : 0.12;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + (o.attack != null ? o.attack : 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfxGain);
    if (counted) {
      this.activeVoices++;
      var self = this, done = false;
      var releaseN = function () { if (!done) { done = true; self.activeVoices = Math.max(0, self.activeVoices - 1); } };
      src.onended = releaseN;
      setTimeout(releaseN, Math.max(60, (o.dur + (o.delay || 0) + 0.25) * 1000));
    }
    src.start(t); src.stop(t + o.dur + 0.05);
  };

  /* ---------- background music scheduler ---------- */

  AudioManager.prototype._startScheduler = function () {
    if (this.musicTimer || !this.ctx) return;
    var self = this;
    this.musicTimer = setInterval(function () { self._schedule(); }, 90);
  };
  AudioManager.prototype._stopScheduler = function () {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  };
  AudioManager.prototype._schedule = function () {
    if (!this.ctx || this.screenPaused || this.ctx.state !== 'running') return;
    var cfg = SCENES[this.sceneKey];
    var ahead = this.ctx.currentTime + 0.35, guard = 0;
    while (this.nextNoteTime < ahead && guard++ < 8) {
      this._playStep(cfg, this.stepIndex, this.nextNoteTime);
      this.nextNoteTime += cfg.step;
      this.stepIndex = (this.stepIndex + 1) % cfg.melody.length;
    }
    if (this.nextNoteTime < this.ctx.currentTime) this.nextNoteTime = this.ctx.currentTime + 0.05;
  };
  AudioManager.prototype._musicTone = function (freq, dur, type, vol, t, attack, filterFreq, freqEnd) {
    this._tone({ freq: freq, dur: dur, type: type, vol: vol, when: t, dest: this.musicGain, attack: attack || 0.01, filterFreq: filterFreq, freqEnd: freqEnd });
  };
  AudioManager.prototype._musicNoise = function (dur, vol, t, type, freq, freqEnd, q, attack) {
    this._noise({ dur: dur, vol: vol, when: t, dest: this.musicGain, filterType: type, freq: freq, freqEnd: freqEnd, q: q, attack: attack || 0.004 });
  };

  /* Each world has its own BGM character, not just a new melody:
     home = music box, piano = warm arpeggio + bass, drums = groove,
     xylophone = bright mallet plucks, garden = sparse chimes + breeze,
     dance = bouncy party beat with kick, clap and hats. */
  AudioManager.prototype._playStep = function (cfg, idx, t) {
    var note = cfg.melody[idx];
    var style = cfg.style || 'music-box';
    var root = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];
    var rootFreq = midiHz(root);

    if (style === 'drums') {
      if (idx % 4 === 0) this._musicTone(132, 0.18, 'sine', 0.17, t, 0.003, null, 46);
      if (idx % 4 === 2) {
        this._musicNoise(0.05, 0.026, t, 'highpass', 6500, null, 0.8, 0.002);
        this._musicTone(1900, 0.045, 'triangle', 0.018, t, 0.002, 2600);
      }
      if (idx % 2 === 1) this._musicNoise(0.028, 0.008, t, 'highpass', 8000, null, 0.7, 0.002);
      if (idx % 8 === 0) this._musicTone(rootFreq, cfg.step * 3, 'sine', 0.09, t, 0.01);
      if (idx % 8 === 4) this._musicTone(midiHz(root + 7), cfg.step * 2, 'sine', 0.055, t, 0.01);
      if (idx % 8 === 6) this._musicTone(midiHz(root + 24), 0.18, 'sine', 0.07, t, 0.003, null, midiHz(root + 16));
      if ((idx === 14 || idx === 22) && note) this._musicTone(midiHz(note), cfg.step * 1.3, 'triangle', 0.035, t, 0.005, 1400);
      return;
    }

    if (style === 'garden') {
      if (note && idx % 2 === 0) {
        this._musicTone(midiHz(note), cfg.step * 2.7, 'triangle', 0.072, t, 0.06, 1650);
        this._musicTone(midiHz(note) * 2, cfg.step * 1.1, 'sine', 0.012, t, 0.06);
      }
      if (idx % 8 === 0) {
        var chord = [0, 4, 7];
        for (var i = 0; i < chord.length; i++) {
          this._musicTone(midiHz(root + 12 + chord[i]), cfg.step * 7.4, 'sine', 0.026, t, 0.55);
        }
      }
      if (idx === 10 || idx === 26) {
        var base = idx === 10 ? 2550 : 2850;
        this._musicTone(base, 0.11, 'sine', 0.026, t, 0.015, null, base * 1.32);
        this._musicTone(base * 1.08, 0.09, 'sine', 0.018, t + 0.14, 0.015, null, base * 1.42);
      }
      if (idx === 0 || idx === 16) this._musicNoise(cfg.step * 15, 0.011, t, 'bandpass', 480, 920, 0.55, 1.1);
      return;
    }

    if (style === 'party') {
      if (note) {
        this._musicTone(midiHz(note), cfg.step * 1.15, 'square', 0.038, t, 0.004, 2300);
        this._musicTone(midiHz(note), cfg.step * 1.5, 'triangle', 0.07, t, 0.006, 1800);
      }
      if (idx % 4 === 0) this._musicTone(148, 0.2, 'sine', 0.16, t, 0.003, null, 46);
      if (idx % 4 === 2) {
        this._musicNoise(0.07, 0.032, t, 'bandpass', 1250, null, 1.1, 0.002);
        this._musicTone(rootFreq, cfg.step * 1.7, 'triangle', 0.105, t, 0.006, 900);
      }
      if (idx % 2 === 0) this._musicNoise(0.032, 0.015, t, 'highpass', 7200, null, 0.8, 0.002);
      if (idx % 8 === 0) this._musicTone(midiHz(root + 12), cfg.step * 7, 'sine', 0.04, t, 0.05);
      if (idx === 15 && note) this._musicTone(midiHz(note) * 2, cfg.step, 'sine', 0.025, t, 0.008);
      return;
    }

    if (note) {
      var freq = midiHz(note);
      if (style === 'piano') {
        this._musicTone(freq, cfg.step * 2.7, 'triangle', 0.125, t, 0.004, 1700);
        this._musicTone(freq * 2, cfg.step * 1.15, 'sine', 0.024, t, 0.004);
      } else if (style === 'mallet') {
        this._musicTone(freq, cfg.step * 1.55, 'sine', 0.135, t, 0.002);
        this._musicTone(freq * 4, cfg.step * 0.42, 'sine', 0.034, t, 0.002);
        this._musicTone(freq * 2, cfg.step * 0.8, 'sine', 0.022, t, 0.002);
      } else {
        this._musicTone(freq, cfg.step * 1.8, 'sine', 0.11, t, 0.005);
        this._musicTone(freq * 4, cfg.step * 0.45, 'sine', 0.016, t, 0.005);
      }
    }

    if (style === 'piano') {
      if (idx % 4 === 0) this._musicTone(rootFreq, cfg.step * 3.8, 'triangle', 0.085, t, 0.01, 900);
      if (idx % 4 === 2) this._musicTone(midiHz(root + 16), cfg.step * 1.4, 'triangle', 0.035, t, 0.008, 1500);
      if (idx % 8 === 0) this._musicTone(midiHz(root + 19), cfg.step * 6, 'sine', 0.032, t, 0.08);
    } else if (style === 'mallet') {
      if (idx % 8 === 0) {
        this._musicTone(rootFreq, cfg.step * 1.7, 'triangle', 0.07, t, 0.004, 1200);
        this._musicTone(midiHz(root + 7), cfg.step * 1.2, 'sine', 0.032, t + 0.02, 0.004);
      }
      if (idx % 4 === 2 && note) this._musicTone(midiHz(note) * 2, cfg.step * 0.75, 'sine', 0.02, t + cfg.step * 0.45, 0.002);
    } else {
      if (idx % 16 === 0) {
        this._musicTone(rootFreq, cfg.step * 15, 'sine', 0.052, t, 0.45);
        this._musicTone(midiHz(root + 7), cfg.step * 15, 'sine', 0.018, t, 0.5);
      }
      if (idx % 16 === 14 && note) this._musicTone(midiHz(note) * 2, cfg.step * 1.1, 'sine', 0.028, t, 0.01);
    }
  };

  /* ---------- instruments (each with its own voice) ---------- */

  AudioManager.prototype._instReady = function () {
    return !!this.ctx && this.settings.instVolume > 0.01;
  };

  AudioManager.prototype.playPiano = function (freq) {
    if (!this._instReady() || !freq) return;
    this.duckMusic();
    var t = this.ctx.currentTime;
    this._tone({ freq: freq, dur: 1.5, type: 'triangle', vol: 0.3, when: t, dest: this.instGain, attack: 0.004, filterFreq: 1700 });
    this._tone({ freq: freq * 2, dur: 0.8, type: 'sine', vol: 0.11, when: t, dest: this.instGain, attack: 0.004 });
    this._tone({ freq: freq * 3, dur: 0.35, type: 'sine', vol: 0.045, when: t, dest: this.instGain, attack: 0.004 });
  };

  AudioManager.prototype.playXylophone = function (freq) {
    if (!this._instReady() || !freq) return;
    this.duckMusic();
    var t = this.ctx.currentTime;
    this._tone({ freq: freq, dur: 0.95, type: 'sine', vol: 0.32, when: t, dest: this.instGain, attack: 0.003 });
    this._tone({ freq: freq * 4, dur: 0.32, type: 'sine', vol: 0.11, when: t, dest: this.instGain, attack: 0.003 });
    this._tone({ freq: freq * 10, dur: 0.12, type: 'sine', vol: 0.028, when: t, dest: this.instGain, attack: 0.002 });
  };

  AudioManager.prototype.playDrum = function (kind) {
    if (!this._instReady()) return;
    this.duckMusic();
    var now = performance.now();
    var key = 'drum-' + kind;
    if (this.lastPlayed[key] && now - this.lastPlayed[key] < 45) return;
    this.lastPlayed[key] = now;
    var t = this.ctx.currentTime, d = this.instGain;
    switch (kind) {
      case 'big':
        this._tone({ freq: 155, freqEnd: 48, dur: 0.45, type: 'sine', vol: 0.5, when: t, dest: d, attack: 0.004 });
        this._noise({ dur: 0.08, vol: 0.07, filterType: 'lowpass', freq: 520, when: t, dest: d, attack: 0.002 });
        break;
      case 'bongoL':
        this._tone({ freq: 330, freqEnd: 185, dur: 0.2, type: 'sine', vol: 0.34, when: t, dest: d, attack: 0.004 });
        this._noise({ dur: 0.04, vol: 0.05, filterType: 'bandpass', freq: 950, q: 1.1, when: t, dest: d, attack: 0.002 });
        break;
      case 'bongoR':
        this._tone({ freq: 245, freqEnd: 140, dur: 0.23, type: 'sine', vol: 0.36, when: t, dest: d, attack: 0.004 });
        this._noise({ dur: 0.04, vol: 0.05, filterType: 'bandpass', freq: 800, q: 1.1, when: t, dest: d, attack: 0.002 });
        break;
      case 'hand':
        this._tone({ freq: 215, freqEnd: 92, dur: 0.26, type: 'sine', vol: 0.36, when: t, dest: d, attack: 0.004 });
        this._noise({ dur: 0.06, vol: 0.08, filterType: 'bandpass', freq: 1300, q: 0.8, when: t, dest: d, attack: 0.002 });
        break;
      case 'tambourine':
        for (var i = 0; i < 6; i++) {
          this._noise({ dur: 0.055, delay: i * 0.013, vol: 0.11, filterType: 'highpass', freq: 6200, when: t, dest: d, attack: 0.002 });
        }
        this._tone({ freq: 5200, dur: 0.14, type: 'triangle', vol: 0.03, when: t, dest: d, attack: 0.002 });
        break;
      case 'cymbal':
        var partials = [418, 557, 726, 977, 1318];
        for (var j = 0; j < partials.length; j++) {
          this._tone({ freq: partials[j], dur: 1.15 - j * 0.13, type: 'triangle', vol: 0.045, when: t, dest: d, attack: 0.002 });
        }
        this._noise({ dur: 0.75, vol: 0.06, filterType: 'highpass', freq: 5200, when: t, dest: d, attack: 0.002 });
        break;
      default:
        this._tone({ freq: 180, freqEnd: 80, dur: 0.25, type: 'sine', vol: 0.35, when: t, dest: d, attack: 0.004 });
    }
  };

  AudioManager.prototype.playBell = function (freq) {
    if (!this._instReady() || !freq) return;
    this.duckMusic();
    var t = this.ctx.currentTime, d = this.instGain;
    this._tone({ freq: freq, dur: 1.9, type: 'sine', vol: 0.2, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 2.76, dur: 1.0, type: 'sine', vol: 0.06, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 5.4, dur: 0.4, type: 'sine', vol: 0.025, when: t, dest: d, attack: 0.003 });
  };

  AudioManager.prototype.playChime = function () {
    if (!this._instReady()) return;
    this.duckMusic();
    var notes = [1568, 2093, 2637, 3136];
    for (var i = 0; i < notes.length; i++) {
      this._tone({ freq: notes[i], dur: 0.7, type: 'sine', vol: 0.1, delay: i * 0.07, dest: this.instGain, attack: 0.003 });
    }
  };

  AudioManager.prototype.playWindChime = function () {
    if (!this._instReady()) return;
    this.duckMusic();
    var scale = [1318.5, 1568, 1760, 2093, 2637];
    var t = this.ctx.currentTime;
    for (var i = 0; i < 4; i++) {
      var f = scale[Math.floor(Math.random() * scale.length)];
      this._tone({ freq: f, dur: 1.1, type: 'sine', vol: 0.09, when: t + i * (0.09 + Math.random() * 0.07), dest: this.instGain, attack: 0.003 });
    }
  };

  AudioManager.prototype.playBird = function () {
    if (!this._instReady()) return;
    this.duckMusic();
    var base = 2700 + Math.random() * 700;
    for (var i = 0; i < 3; i++) {
      this._tone({ freq: base, freqEnd: base * 1.38, dur: 0.12, type: 'sine', vol: 0.09, delay: i * 0.18, dest: this.instGain, attack: 0.02 });
    }
  };

  AudioManager.prototype.playBubble = function () {
    if (!this._instReady()) return;
    this.duckMusic();
    var f = 520 + Math.random() * 220;
    this._tone({ freq: f, freqEnd: 1250, dur: 0.16, type: 'sine', vol: 0.16, dest: this.instGain, attack: 0.01 });
    this._tone({ freq: f * 1.4, freqEnd: 1800, dur: 0.13, delay: 0.07, type: 'sine', vol: 0.09, dest: this.instGain, attack: 0.01 });
  };

  /* ---------- UI sound effects ---------- */

  AudioManager.prototype.playSfx = function (name) {
    if (!this.ctx || !this.settings.sfx) return;
    var now = performance.now();
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 110) return;
    this.lastPlayed[name] = now;
    var d = this.sfxGain;
    switch (name) {
      case 'pop':
        this._tone({ freq: 520, freqEnd: 150, dur: 0.13, type: 'sine', vol: 0.18, dest: d, attack: 0.005 });
        this._noise({ dur: 0.07, vol: 0.07, filterType: 'bandpass', freq: 1400, q: 1.2, dest: d, attack: 0.005 });
        break;
      case 'sparkle':
        [1568, 2093, 2637].forEach(function (f, i) {
          this._tone({ freq: f, dur: 0.5, type: 'sine', vol: 0.07, delay: i * 0.06, dest: d, attack: 0.008 });
        }, this);
        break;
      case 'twinkle':
        this._tone({ freq: 2637, dur: 0.4, type: 'sine', vol: 0.06, dest: d, attack: 0.01 });
        this._tone({ freq: 3136, dur: 0.45, delay: 0.08, type: 'sine', vol: 0.05, dest: d, attack: 0.01 });
        break;
      case 'boing':
        this._tone({ freq: 180, freqEnd: 540, dur: 0.26, type: 'sine', vol: 0.16, dest: d, attack: 0.015 });
        this._tone({ freq: 540, freqEnd: 330, dur: 0.2, delay: 0.15, type: 'sine', vol: 0.07, dest: d, attack: 0.015 });
        break;
      case 'bounce':
        this._tone({ freq: 300, freqEnd: 700, dur: 0.17, type: 'triangle', vol: 0.13, dest: d, attack: 0.01 });
        this._tone({ freq: 700, freqEnd: 430, dur: 0.15, delay: 0.13, type: 'triangle', vol: 0.07, dest: d, attack: 0.01 });
        break;
      case 'whoosh':
        this._noise({ dur: 0.36, vol: 0.09, filterType: 'bandpass', freq: 380, freqEnd: 1500, q: 1.4, dest: d, attack: 0.07 });
        break;
      case 'bell':
        this._tone({ freq: 2093, dur: 1.1, type: 'sine', vol: 0.08, dest: d, attack: 0.008 });
        this._tone({ freq: 2637, dur: 0.8, delay: 0.07, type: 'sine', vol: 0.05, dest: d, attack: 0.008 });
        break;
      case 'bubble':
        this._tone({ freq: 740, freqEnd: 1600, dur: 0.14, type: 'sine', vol: 0.1, dest: d, attack: 0.008 });
        break;
      default:
        this._tone({ freq: 620, freqEnd: 920, dur: 0.15, type: 'sine', vol: 0.12, dest: d, attack: 0.012 });
    }
  };

  /* ---------- Phoebi's own voice ---------- */

  AudioManager.prototype.playMascotVoice = function () {
    if (!this.settings.sfx) return;
    var now = performance.now();
    if (now - this.lastMascotAt < 1100) return;
    this.lastMascotAt = now;
    if (this.mascotBroken) { this._mascotFallback(); return; }
    try {
      if (!this.mascotAudio) {
        this.mascotAudio = new Audio();
        this.mascotAudio.preload = 'none';
        this.mascotAudio.src = MASCOT_URL;
        var self = this;
        this.mascotAudio.onerror = function () { self.mascotBroken = true; };
      }
      this.mascotAudio.volume = clamp(this.settings.volume * this.settings.sfxVolume, 0, 1);
      this.mascotAudio.currentTime = 0;
      var p = this.mascotAudio.play();
      if (p && p.catch) {
        var self2 = this;
        p.catch(function () { self2.mascotBroken = true; self2._mascotFallback(); });
      }
    } catch (e) {
      this.mascotBroken = true;
      this._mascotFallback();
    }
  };

  AudioManager.prototype._mascotFallback = function () {
    /* two happy giggle chirps if her clip cannot load */
    if (!this.ctx || !this.settings.sfx) return;
    this._tone({ freq: 640, freqEnd: 980, dur: 0.15, type: 'triangle', vol: 0.12, dest: this.sfxGain, attack: 0.02 });
    this._tone({ freq: 760, freqEnd: 1180, dur: 0.17, delay: 0.16, type: 'triangle', vol: 0.12, dest: this.sfxGain, attack: 0.02 });
  };

  window.LittleMusicianAudio = new AudioManager();
})();
