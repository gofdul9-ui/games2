/* ============================================================
   Phoebi Chubi – central Audio Manager
   One manager for everything: background music, sound effects,
   ambient sounds and Phoebi's voice. No object owns audio.

   - Everything is synthesised with Web Audio (no audio files to
     break, tiny download) except Phoebi's own voice clip.
   - Audio starts only after the first user gesture (autoplay law).
   - Voice count is capped + per-sound throttling, so toddler
     tapping never stacks into a noisy mess.
   - If Phoebi's clip fails to load, a soft squeak fallback plays
     and the game carries on silently — never an error on screen.
   ============================================================ */
(function () {
  'use strict';

  /* The wavelink the grown-up supplied decoded to this HTTPS file. */
  var PHOEBI_VOICE_URL = 'https://www.myinstants.com/media/sounds/phoebechubby.mp3';
  var SETTINGS_KEY = 'phoebi-chubi-settings-v1';
  var MAX_VOICES = 7;

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* Gentle original pentatonic loops, one melody per world. 0 = rest. */
  var WORLDS = {
    sky: {
      step: 0.42,
      roots: [48, 43, 45, 41], /* C  G  Am F */
      melody: [72,0,76,79, 81,79,76,74, 72,0,76,79, 84,81,79,76,
               74,76,79,81, 79,76,74,72, 74,0,71,74, 72,0,0,0]
    },
    garden: {
      step: 0.40,
      roots: [43, 38, 40, 36], /* G  D  Em C (soft, rounded down) */
      melody: [79,0,81,83, 86,83,81,79, 78,0,79,81, 83,81,79,76,
               78,79,81,83, 86,88,86,83, 81,79,78,76, 79,0,0,0]
    },
    ocean: {
      step: 0.58,
      roots: [45, 41, 48, 43], /* Am F  C  G */
      melody: [69,0,72,76, 79,76,72,69, 71,0,74,76, 81,76,74,71,
               69,72,76,79, 81,84,81,76, 74,72,71,69, 72,0,0,0]
    },
    animals: {
      step: 0.38,
      roots: [48, 41, 48, 43], /* C  F  C  G */
      melody: [72,76,79,76, 81,79,76,72, 74,76,79,81, 79,76,74,71,
               72,76,79,76, 84,81,79,76, 79,81,79,76, 72,0,76,0]
    }
  };

  function loadSettings() {
    var s = { volume: 0.8, muted: false, music: true, voice: true };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number') s.volume = clamp(p.volume, 0, 1);
        s.muted = !!p.muted; s.music = p.music !== false; s.voice = p.voice !== false;
      }
    } catch (e) { /* private mode etc — defaults are fine */ }
    return s;
  }

  function AudioManager() {
    this.settings = loadSettings();
    this.ctx = null;
    this.master = null; this.musicGain = null; this.sfxGain = null; this.ambGain = null;
    this.noiseBuffer = null;
    this.activeVoices = 0;
    this.lastPlayed = {};
    this.world = 'sky';
    this.musicTimer = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.ambientNodes = [];
    this.ambientTimer = null;
    this.menuPaused = false;
    this.mascotAudio = null;
    this.mascotBroken = false;
    this.lastVoiceAt = 0;
    var self = this;
    document.addEventListener('visibilitychange', function () {
      if (!self.ctx) return;
      if (document.hidden) { self.ctx.suspend().catch(function () {}); }
      else if (!self.menuPaused) { self.ctx.resume().catch(function () {}); }
    });
  }

  /* ---------- lifecycle ---------- */

  AudioManager.prototype.ensure = function () {
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this._masterLevel();
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = this.settings.music ? 0.5 : 0;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.master);
      this.ambGain = this.ctx.createGain(); this.ambGain.gain.value = 0.8;
      this.ambGain.connect(this.master);

      /* shared white-noise buffer for whooshes, rustles, water */
      var len = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var data = this.noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this._startScheduler();
      this._startAmbient(this.world);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
    return true;
  };

  AudioManager.prototype._masterLevel = function () {
    return this.settings.muted ? 0 : this.settings.volume * 0.9;
  };

  AudioManager.prototype._save = function () {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (e) {}
  };

  /* ---------- parent settings ---------- */

  AudioManager.prototype.setMuted = function (m) {
    this.settings.muted = !!m; this._save();
    if (this.ctx) this.master.gain.setTargetAtTime(this._masterLevel(), this.ctx.currentTime, 0.03);
  };

  AudioManager.prototype.setVolume = function (v) {
    this.settings.volume = clamp(v, 0, 1); this._save();
    if (this.settings.volume > 0) { this.settings.muted = false; }
    if (this.ctx) this.master.gain.setTargetAtTime(this._masterLevel(), this.ctx.currentTime, 0.03);
    if (this.mascotAudio) this.mascotAudio.volume = this._masterLevel();
  };

  AudioManager.prototype.setMusicEnabled = function (on) {
    this.settings.music = !!on; this._save();
    if (this.ctx) this.musicGain.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx.currentTime, 0.25);
  };

  AudioManager.prototype.setVoiceEnabled = function (on) {
    this.settings.voice = !!on; this._save();
    if (!on && this.mascotAudio) { try { this.mascotAudio.pause(); } catch (e) {} }
  };

  AudioManager.prototype.pauseForMenu = function () {
    this.menuPaused = true;
    this._stopScheduler(); this._stopAmbient();
    if (this.mascotAudio) { try { this.mascotAudio.pause(); } catch (e) {} }
  };

  AudioManager.prototype.resumeFromMenu = function () {
    this.menuPaused = false;
    if (!this.ensure()) return;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this.stepIndex = 0;
    this._startScheduler();
    this._startAmbient(this.world);
  };

  AudioManager.prototype.setWorld = function (id) {
    if (!WORLDS[id]) id = 'sky';
    this.world = id;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.1;
      this._stopAmbient();
      if (!this.menuPaused) this._startAmbient(id);
    }
  };

  /* ---------- tiny synth helpers ---------- */

  AudioManager.prototype._tone = function (o) {
    /* Music/ambient tones never count against the SFX voice cap,
       otherwise long soft pad chords would crowd out tap sounds. */
    var isSfx = !o.dest || o.dest === this.sfxGain;
    if (!this.ctx || (isSfx && this.activeVoices >= MAX_VOICES)) return;
    var ctx = this.ctx;
    var t = o.when != null ? o.when : ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.freq), t);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd), t + o.dur);
    var g = ctx.createGain();
    var vol = o.vol != null ? o.vol : 0.15;
    var atk = o.attack != null ? o.attack : 0.012;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    var head = osc;
    if (o.filterFreq) {
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.filterFreq;
      osc.connect(f); head = f;
    }
    head.connect(g); g.connect(o.dest || this.sfxGain);
    if (isSfx) this.activeVoices++;
    var self = this, done = false;
    osc.onended = function () { if (!done) { done = true; if (isSfx) self.activeVoices--; } };
    osc.start(t); osc.stop(t + o.dur + 0.05);
  };

  AudioManager.prototype._noise = function (o) {
    if (!this.ctx || this.activeVoices >= MAX_VOICES) return;
    var ctx = this.ctx;
    var t = o.when != null ? o.when : ctx.currentTime + (o.delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer; src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.filterType || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 800, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.freqEnd), t + o.dur);
    f.Q.value = o.q != null ? o.q : 0.9;
    var g = ctx.createGain();
    var vol = o.vol != null ? o.vol : 0.12;
    var atk = o.attack != null ? o.attack : Math.min(0.06, o.dur * 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfxGain);
    this.activeVoices++;
    var self = this, done = false;
    src.onended = function () { if (!done) { done = true; self.activeVoices--; } };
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
    if (!this.ctx || this.menuPaused || this.ctx.state !== 'running') return;
    var cfg = WORLDS[this.world];
    var ahead = this.ctx.currentTime + 0.35;
    var guard = 0;
    while (this.nextNoteTime < ahead && guard++ < 8) {
      this._playStep(cfg, this.stepIndex, this.nextNoteTime);
      this.nextNoteTime += cfg.step;
      this.stepIndex = (this.stepIndex + 1) % cfg.melody.length;
    }
    if (this.nextNoteTime < this.ctx.currentTime) this.nextNoteTime = this.ctx.currentTime + 0.05;
  };

  AudioManager.prototype._playStep = function (cfg, idx, t) {
    var note = cfg.melody[idx];
    if (note) {
      this._tone({ freq: midiHz(note), dur: cfg.step * 1.7, type: 'triangle', vol: 0.16, when: t, dest: this.musicGain, attack: 0.02 });
      this._tone({ freq: midiHz(note) * 2, dur: cfg.step * 1.1, type: 'sine', vol: 0.035, when: t, dest: this.musicGain, attack: 0.02 });
    }
    if (idx % 8 === 0) {
      var root = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];
      this._tone({ freq: midiHz(root), dur: cfg.step * 7.5, type: 'sine', vol: 0.10, when: t, dest: this.musicGain, attack: 0.25 });
      var chord = [0, 4, 7];
      for (var i = 0; i < chord.length; i++) {
        this._tone({ freq: midiHz(root + 12 + chord[i]), dur: cfg.step * 7.5, type: 'sine', vol: 0.028, when: t, dest: this.musicGain, attack: 0.4 });
      }
    }
    if (idx % 4 === 0) {
      var root2 = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];
      this._tone({ freq: midiHz(root2 + 7), dur: cfg.step * 1.6, type: 'sine', vol: 0.06, when: t + cfg.step * 2, dest: this.musicGain, attack: 0.03 });
    }
  };

  /* ---------- ambient layer ---------- */

  AudioManager.prototype._startAmbient = function (world) {
    if (!this.ctx) return;
    this._stopAmbient(true);
    var ctx = this.ctx;
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer; src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = world === 'ocean' ? 380 : 520;
    var g = ctx.createGain();
    var base = world === 'ocean' ? 0.055 : 0.016;
    g.gain.value = base;
    /* slow breathing LFO so the breeze/waves swell and fade */
    var lfo = ctx.createOscillator(); lfo.frequency.value = world === 'ocean' ? 0.09 : 0.06;
    var lfoGain = ctx.createGain(); lfoGain.gain.value = base * 0.7;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(this.ambGain);
    src.start(); lfo.start();
    this.ambientNodes = [src, lfo];
    this._scheduleAmbientEvent(world);
  };

  AudioManager.prototype._stopAmbient = function (keepTimer) {
    for (var i = 0; i < this.ambientNodes.length; i++) {
      try { this.ambientNodes[i].stop(); } catch (e) {}
      try { this.ambientNodes[i].disconnect(); } catch (e) {}
    }
    this.ambientNodes = [];
    if (this.ambientTimer) { clearTimeout(this.ambientTimer); this.ambientTimer = null; }
    if (!keepTimer) { /* timer cleared above in all cases */ }
  };

  AudioManager.prototype._scheduleAmbientEvent = function (world) {
    var self = this;
    var wait = 7000 + Math.random() * 8000;
    this.ambientTimer = setTimeout(function () {
      if (!self.ctx || self.menuPaused || document.hidden) { self._scheduleAmbientEvent(world); return; }
      var r = Math.random();
      if (world === 'ocean') {
        if (r < 0.6) self._sfxBubble(true);
        else self._noise({ dur: 1.6, vol: 0.05, filterType: 'lowpass', freq: 500, freqEnd: 220, dest: self.ambGain, attack: 0.7 });
      } else if (r < 0.55) {
        self._sfxChirp(true);
      } else if (r < 0.8) {
        self._noise({ dur: 2.2, vol: 0.035, filterType: 'bandpass', freq: 600, freqEnd: 1100, q: 0.6, dest: self.ambGain, attack: 0.9 });
      } else {
        self._tone({ freq: 2093, dur: 1.4, type: 'sine', vol: 0.045, dest: self.ambGain, attack: 0.01 });
        self._tone({ freq: 2637, dur: 1.1, type: 'sine', vol: 0.03, delay: 0.16, dest: self.ambGain, attack: 0.01 });
      }
      self._scheduleAmbientEvent(world);
    }, wait);
  };

  /* ---------- sound effects ---------- */

  AudioManager.prototype.playSfx = function (name) {
    if (!this.ctx || this.settings.muted) return;
    var now = performance.now();
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 140) return;
    this.lastPlayed[name] = now;
    switch (name) {
      case 'sparkle': this._sfxSparkle(); break;
      case 'pop': this._sfxPop(520); break;
      case 'bubble': this._sfxBubble(); break;
      case 'chime': this._sfxChime(); break;
      case 'fluffy': this._sfxFluffy(); break;
      case 'giggle': this._sfxGiggle(); break;
      case 'whoosh': this._sfxWhoosh(); break;
      case 'boing': this._sfxBoing(); break;
      case 'splash': this._sfxSplash(); break;
      case 'chirp': this._sfxChirp(); break;
      case 'meow': this._sfxMeow(); break;
      case 'squeak': this._sfxSqueak(); break;
      case 'growl': this._sfxGrowl(); break;
      case 'quack': this._sfxQuack(); break;
      case 'trumpet': this._sfxTrumpet(); break;
      case 'buzz': this._sfxBuzz(); break;
      case 'flutter': this._sfxFlutter(); break;
      case 'rustle': this._sfxRustle(); break;
      case 'thud': this._sfxThud(); break;
      case 'harp': this._sfxHarp(); break;
      case 'lullaby': this._sfxLullaby(); break;
      case 'blip': this._sfxBlip(); break;
      case 'swim': this._sfxSwim(); break;
      default: this._sfxBlip(); break;
    }
  };

  AudioManager.prototype._sfxSparkle = function () {
    var notes = [1568, 2093, 2637, 3136];
    for (var i = 0; i < notes.length; i++)
      this._tone({ freq: notes[i], dur: 0.5, type: 'sine', vol: 0.09, delay: i * 0.07, attack: 0.008 });
  };

  AudioManager.prototype._sfxPop = function (f) {
    this._tone({ freq: f || 520, freqEnd: 140, dur: 0.13, type: 'sine', vol: 0.20, attack: 0.005 });
    this._noise({ dur: 0.08, vol: 0.10, filterType: 'bandpass', freq: 1400, q: 1.2, attack: 0.005 });
  };

  AudioManager.prototype._sfxBubble = function (soft) {
    var v = soft ? 0.05 : 0.13;
    this._tone({ freq: 700 + Math.random() * 250, freqEnd: 1600, dur: 0.14, type: 'sine', vol: v, attack: 0.008 });
    if (!soft) this._tone({ freq: 1200, freqEnd: 2300, dur: 0.2, type: 'sine', vol: 0.06, delay: 0.05, attack: 0.01 });
  };

  AudioManager.prototype._sfxChime = function () {
    this._tone({ freq: 1318, dur: 0.9, type: 'sine', vol: 0.10, attack: 0.01 });
    this._tone({ freq: 1760, dur: 0.8, type: 'sine', vol: 0.07, delay: 0.09, attack: 0.01 });
    this._tone({ freq: 2637, dur: 0.6, type: 'sine', vol: 0.04, delay: 0.18, attack: 0.01 });
  };

  AudioManager.prototype._sfxFluffy = function () {
    this._noise({ dur: 0.45, vol: 0.13, filterType: 'lowpass', freq: 520, freqEnd: 300, attack: 0.16 });
    this._tone({ freq: 262, freqEnd: 330, dur: 0.35, type: 'sine', vol: 0.05, attack: 0.08 });
  };

  AudioManager.prototype._sfxGiggle = function () {
    /* four soft "hee-hee" pulses climbing up */
    for (var i = 0; i < 4; i++) {
      var f = 720 + i * 110;
      this._tone({ freq: f, freqEnd: f * 1.28, dur: 0.11, type: 'triangle', vol: 0.12, delay: i * 0.115, attack: 0.02 });
    }
    this._tone({ freq: 1568, dur: 0.4, type: 'sine', vol: 0.05, delay: 0.48, attack: 0.02 });
  };

  AudioManager.prototype._sfxWhoosh = function () {
    this._noise({ dur: 0.38, vol: 0.12, filterType: 'bandpass', freq: 380, freqEnd: 1500, q: 1.4, attack: 0.07 });
  };

  AudioManager.prototype._sfxBoing = function () {
    this._tone({ freq: 180, freqEnd: 520, dur: 0.28, type: 'sine', vol: 0.11, attack: 0.015 });
    this._tone({ freq: 520, freqEnd: 340, dur: 0.22, type: 'sine', vol: 0.05, delay: 0.16, attack: 0.015 });
  };

  AudioManager.prototype._sfxSplash = function () {
    this._noise({ dur: 0.5, vol: 0.13, filterType: 'lowpass', freq: 900, freqEnd: 260, attack: 0.05 });
    this._tone({ freq: 900, freqEnd: 350, dur: 0.3, type: 'sine', vol: 0.06, delay: 0.06, attack: 0.03 });
    this._tone({ freq: 1300, freqEnd: 600, dur: 0.25, type: 'sine', vol: 0.045, delay: 0.16, attack: 0.03 });
  };

  AudioManager.prototype._sfxChirp = function (soft) {
    var v = soft ? 0.035 : 0.08, n = 3;
    for (var i = 0; i < n; i++) {
      var f = 2400 + Math.random() * 500;
      this._tone({ freq: f, freqEnd: f * 1.35, dur: 0.11, type: 'sine', vol: v, delay: i * 0.17, attack: 0.02 });
    }
  };

  AudioManager.prototype._sfxMeow = function () {
    this._tone({ freq: 660, freqEnd: 470, dur: 0.2, type: 'sawtooth', vol: 0.05, filterFreq: 1300, attack: 0.05 });
    this._tone({ freq: 470, freqEnd: 720, dur: 0.3, type: 'sawtooth', vol: 0.05, filterFreq: 1300, delay: 0.18, attack: 0.04 });
  };

  AudioManager.prototype._sfxSqueak = function () {
    this._tone({ freq: 1350, freqEnd: 1900, dur: 0.12, type: 'sine', vol: 0.08, attack: 0.02 });
    this._tone({ freq: 1500, freqEnd: 2050, dur: 0.14, type: 'sine', vol: 0.07, delay: 0.15, attack: 0.02 });
  };

  AudioManager.prototype._sfxGrowl = function () {
    /* friendly bear hum, never scary */
    for (var i = 0; i < 3; i++)
      this._tone({ freq: 118, freqEnd: 132, dur: 0.16, type: 'sine', vol: 0.11, delay: i * 0.17, attack: 0.04 });
    this._tone({ freq: 236, dur: 0.5, type: 'sine', vol: 0.03, delay: 0.05, attack: 0.1 });
  };

  AudioManager.prototype._sfxQuack = function () {
    this._tone({ freq: 330, freqEnd: 210, dur: 0.1, type: 'square', vol: 0.06, filterFreq: 950, attack: 0.015 });
    this._tone({ freq: 310, freqEnd: 200, dur: 0.12, type: 'square', vol: 0.06, filterFreq: 950, delay: 0.14, attack: 0.015 });
  };

  AudioManager.prototype._sfxTrumpet = function () {
    /* baby-elephant toot: a gentle rising honk */
    this._tone({ freq: 380, freqEnd: 640, dur: 0.45, type: 'sawtooth', vol: 0.045, filterFreq: 850, attack: 0.09 });
    this._tone({ freq: 760, freqEnd: 1280, dur: 0.45, type: 'sine', vol: 0.03, attack: 0.09 });
  };

  AudioManager.prototype._sfxBuzz = function () {
    for (var i = 0; i < 6; i++)
      this._tone({ freq: 185 + (i % 2) * 22, dur: 0.07, type: 'sawtooth', vol: 0.035, filterFreq: 700, delay: i * 0.07, attack: 0.02 });
  };

  AudioManager.prototype._sfxFlutter = function () {
    this._noise({ dur: 0.3, vol: 0.08, filterType: 'highpass', freq: 1800, attack: 0.05 });
    var notes = [880, 1175, 1568];
    for (var i = 0; i < notes.length; i++)
      this._tone({ freq: notes[i], dur: 0.3, type: 'sine', vol: 0.05, delay: i * 0.06, attack: 0.02 });
  };

  AudioManager.prototype._sfxRustle = function () {
    this._noise({ dur: 0.45, vol: 0.09, filterType: 'highpass', freq: 2400, attack: 0.08 });
  };

  AudioManager.prototype._sfxThud = function () {
    this._tone({ freq: 170, freqEnd: 90, dur: 0.18, type: 'sine', vol: 0.14, attack: 0.01 });
    this._tone({ freq: 1046, dur: 0.5, type: 'sine', vol: 0.05, delay: 0.08, attack: 0.01 });
  };

  AudioManager.prototype._sfxHarp = function () {
    var scale = [523, 587, 659, 784, 880, 1046, 1318];
    for (var i = 0; i < scale.length; i++)
      this._tone({ freq: scale[i], dur: 0.7, type: 'triangle', vol: 0.07, delay: i * 0.07, attack: 0.01 });
  };

  AudioManager.prototype._sfxLullaby = function () {
    var notes = [659, 587, 523, 587];
    for (var i = 0; i < notes.length; i++)
      this._tone({ freq: notes[i], dur: 0.55, type: 'sine', vol: 0.08, delay: i * 0.2, attack: 0.05 });
  };

  AudioManager.prototype._sfxBlip = function () {
    var f = 500 + Math.random() * 300;
    this._tone({ freq: f, freqEnd: f * 1.4, dur: 0.16, type: 'sine', vol: 0.10, attack: 0.015 });
  };

  AudioManager.prototype._sfxSwim = function () {
    this._noise({ dur: 0.35, vol: 0.09, filterType: 'lowpass', freq: 700, freqEnd: 320, attack: 0.06 });
    this._tone({ freq: 420, freqEnd: 760, dur: 0.3, type: 'sine', vol: 0.05, delay: 0.05, attack: 0.05 });
  };

  /* ---------- Phoebi's voice ---------- */

  AudioManager.prototype.playPhoebiVoice = function () {
    if (!this.settings.voice) { this._sfxGiggle(); return; }
    var now = performance.now();
    if (now - this.lastVoiceAt < 800) return;
    this.lastVoiceAt = now;

    if (this.mascotBroken) { this._sfxGiggle(); return; }

    try {
      if (!this.mascotAudio) {
        this.mascotAudio = new Audio();
        this.mascotAudio.preload = 'none';
        this.mascotAudio.src = PHOEBI_VOICE_URL;
        var self = this;
        this.mascotAudio.onerror = function () { self.mascotBroken = true; };
      }
      this.mascotAudio.volume = this.settings.muted ? 0 : clamp(this.settings.volume, 0, 1);
      this.mascotAudio.currentTime = 0;
      var p = this.mascotAudio.play();
      if (p && p.catch) {
        var self2 = this;
        p.catch(function () { self2.mascotBroken = true; self2._sfxGiggle(); });
      }
    } catch (e) {
      this.mascotBroken = true;
      this._sfxGiggle(); /* soft squeak-giggle fallback — never an error */
    }
  };

  window.PhoebiAudio = new AudioManager();
})();
