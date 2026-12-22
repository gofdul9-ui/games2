/* ============================================================
   My Little Phoebi – central Audio Manager
   Four channels: background music, sound effects, Phoebi's
   voice (her signature clip, with synthesized giggle fallback)
   and environmental ambience. Indonesian narration clips play
   on the voice channel with id-ID TTS fallback. Music ducks
   under narration. Audio starts only after the first gesture.
   ============================================================ */
(function () {
  'use strict';

  var MASCOT_URL = 'https://www.myinstants.com/media/sounds/phoebechubby.mp3';
  var SETTINGS_KEY = 'my-little-phoebi-settings-v1';
  var MAX_VOICES = 36;
  var RECORDED = { halo: 1, nyam: 1, mandi: 1, tidur: 1, main: 1 };

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* One BGM character per room. 0 = rest. */
  var SCENES = {
    living:  { step: 0.44, style: 'marimba', level: 1.0,  roots: [48, 43, 41, 45], melody: [72,76,79,81, 79,76,74,76, 72,74,76,79, 84,81,79,76, 74,76,79,81, 79,76,74,72, 76,74,72,74, 72,0,0,0] },
    kitchen: { step: 0.38, style: 'bells',   level: 0.95, roots: [48, 41, 43, 45], melody: [72,76,79,84, 81,79,76,74, 72,74,76,79, 81,79,84,81, 79,76,74,76, 72,74,76,74, 76,79,76,74, 72,0,0,0] },
    bath:    { step: 0.46, style: 'chime',   level: 0.9,  roots: [45, 41, 48, 43], melody: [69,72,76,79, 76,72,69,72, 74,77,81,79, 76,74,72,69, 69,72,76,79, 83,79,76,74, 72,69,67,69, 72,0,0,0] },
    bedroom: { step: 0.62, style: 'lullaby', level: 0.6,  roots: [41, 45, 43, 48], melody: [65,69,72,69, 65,69,72,74, 72,69,65,64, 65,69,67,69, 65,67,69,72, 74,72,69,67, 65,0,64,0, 65,0,0,0] },
    play:    { step: 0.36, style: 'marimba', level: 1.0,  roots: [48, 43, 45, 41], melody: [72,79,84,79, 81,79,76,79, 72,76,79,84, 86,84,81,79, 76,79,81,84, 81,79,76,74, 72,76,79,76, 74,0,72,0] },
    dress:   { step: 0.42, style: 'chime',   level: 0.9,  roots: [43, 48, 41, 45], melody: [67,71,74,79, 76,74,71,74, 72,76,79,84, 81,79,76,79, 74,79,81,79, 76,74,71,69, 67,69,71,74, 72,0,0,0] }
  };

  function loadSettings() {
    var s = { volume: 0.85, musicVolume: 0.7, sfxVolume: 0.85, voiceVolume: 0.95, music: true, sfx: true, voice: true, muted: false };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number') s.volume = clamp(p.volume, 0, 1);
        if (typeof p.musicVolume === 'number') s.musicVolume = clamp(p.musicVolume, 0, 1);
        if (typeof p.sfxVolume === 'number') s.sfxVolume = clamp(p.sfxVolume, 0, 1);
        if (typeof p.voiceVolume === 'number') s.voiceVolume = clamp(p.voiceVolume, 0, 1);
        s.music = p.music !== false; s.sfx = p.sfx !== false; s.voice = p.voice !== false; s.muted = p.muted === true;
      }
    } catch (e) {}
    return s;
  }

  function AudioManager() {
    this.settings = loadSettings();
    this.ctx = null;
    this.master = null; this.compressor = null;
    this.musicGain = null; this.sfxGain = null; this.ambGain = null;
    this.noiseBuffer = null;
    this.activeVoices = 0;
    this.lastPlayed = {};
    this.sceneKey = 'living';
    this.musicTimer = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.ducked = false;
    this.duckToken = 0;
    this.screenPaused = false;
    this.mascotAudio = null;
    this.mascotBroken = false;
    this.lastMascotAt = 0;
    this.clipPlayer = null;
    this.showerNodes = null;
    this.sceneToken = 0;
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
      this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
      this.ambGain = this.ctx.createGain(); this.ambGain.connect(this.master);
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

  AudioManager.prototype._masterLevel = function () {
    return this.settings.muted ? 0 : this.settings.volume * 0.95;
  };
  AudioManager.prototype._musicLevel = function () {
    if (!this.settings.music) return 0;
    var scene = SCENES[this.sceneKey];
    return this.settings.musicVolume * 0.5 * (this.ducked ? 0.45 : 1) * (scene ? scene.level : 1);
  };
  AudioManager.prototype._applyGains = function (immediate) {
    if (!this.ctx) return;
    var t = this.ctx.currentTime;
    var vals = [
      [this.master, this._masterLevel()],
      [this.musicGain, this._musicLevel()],
      [this.sfxGain, this.settings.sfx ? this.settings.sfxVolume * 0.9 : 0],
      [this.ambGain, this.settings.sfx ? this.settings.sfxVolume * 0.9 : 0]
    ];
    for (var i = 0; i < vals.length; i++) {
      if (!vals[i][0]) continue;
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
    else if (channel === 'sfx') s.sfxVolume = clamp(v, 0, 1);
    else if (channel === 'voice') s.voiceVolume = clamp(v, 0, 1);
    else s.volume = clamp(v, 0, 1);
    this._save(); this._applyGains(false);
    if (this.clipPlayer) this.clipPlayer.volume = clamp(this._masterLevel() * s.voiceVolume, 0, 1);
    if (this.mascotAudio) this.mascotAudio.volume = clamp(this._masterLevel() * s.sfxVolume, 0, 1);
  };
  AudioManager.prototype.setMusicEnabled = function (on) { this.settings.music = !!on; this._save(); this._applyGains(false); };
  AudioManager.prototype.setSfxEnabled = function (on) {
    this.settings.sfx = !!on; this._save(); this._applyGains(false);
    if (!on) this.setShower(false);
  };
  AudioManager.prototype.setVoiceEnabled = function (on) {
    this.settings.voice = !!on; this._save();
    if (!on) this._stopSpeech();
  };
  AudioManager.prototype.setMuted = function (on) {
    this.settings.muted = !!on; this._save(); this._applyGains(false);
    if (on) this._stopSpeech();
    if (this.clipPlayer) this.clipPlayer.volume = clamp(this._masterLevel() * this.settings.voiceVolume, 0, 1);
  };

  AudioManager.prototype.setScene = function (key) {
    if (!SCENES[key]) key = 'living';
    this.sceneKey = key;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.15;
      var token = ++this.sceneToken, self = this, t = this.ctx.currentTime;
      try {
        this.musicGain.gain.cancelScheduledValues(t);
        this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), t);
        this.musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.16);
      } catch (e) {}
      setTimeout(function () { if (self.sceneToken === token) self._applyGains(false); }, 220);
    }
    if (key !== 'bath') this.setShower(false);
  };

  AudioManager.prototype.duckMusic = function (ms) {
    if (!this.ctx) return;
    this.ducked = true;
    this._applyGains(false);
    var token = ++this.duckToken, self = this;
    setTimeout(function () {
      if (self.duckToken === token) { self.ducked = false; self._applyGains(false); }
    }, ms || 1200);
  };

  /* ---------- shower ambience loop ---------- */

  AudioManager.prototype.setShower = function (on) {
    if (!this.ctx || !this.noiseBuffer) { if (!on) this.showerNodes = null; return; }
    var t = this.ctx.currentTime;
    if (on && !this.showerNodes && this.settings.sfx) {
      var src = this.ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
      var f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.5;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.7);
      src.connect(f); f.connect(g); g.connect(this.ambGain);
      src.start(t);
      this.showerNodes = { src: src, gain: g };
    } else if (!on && this.showerNodes) {
      var nodes = this.showerNodes;
      this.showerNodes = null;
      try { nodes.gain.gain.setTargetAtTime(0.0001, t, 0.3); } catch (e) {}
      setTimeout(function () { try { nodes.src.stop(); } catch (e) {} }, 900);
    }
  };

  /* ---------- synth primitives (shared voice cap) ---------- */

  AudioManager.prototype._tone = function (o) {
    if (!this.ctx) return;
    var counted = !o.dest || o.dest === this.sfxGain;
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
    var counted = !o.dest || o.dest === this.sfxGain;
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
  AudioManager.prototype._schedule = function () {
    if (!this.ctx || this.ctx.state !== 'running') return;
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
  AudioManager.prototype._ambTone = function (freq, dur, type, vol, t, attack, freqEnd) {
    this._tone({ freq: freq, dur: dur, type: type, vol: vol, when: t, dest: this.ambGain, attack: attack || 0.01, freqEnd: freqEnd });
  };

  AudioManager.prototype._playStep = function (cfg, idx, t) {
    var note = cfg.melody[idx];
    var style = cfg.style;
    var root = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];

    if (note) {
      var freq = midiHz(note);
      if (style === 'marimba') {
        this._musicTone(freq, cfg.step * 1.4, 'sine', 0.12, t, 0.004);
        this._musicTone(freq * 4, cfg.step * 0.4, 'sine', 0.022, t, 0.004);
      } else if (style === 'bells') {
        this._musicTone(freq, cfg.step * 1.8, 'sine', 0.09, t, 0.008);
        this._musicTone(freq * 2.76, cfg.step * 0.8, 'sine', 0.02, t, 0.008);
      } else if (style === 'chime') {
        this._musicTone(freq, cfg.step * 1.5, 'sine', 0.1, t, 0.005);
        this._musicTone(freq * 4, cfg.step * 0.45, 'sine', 0.028, t, 0.005);
      } else {
        if (idx % 2 === 0) this._musicTone(freq, cfg.step * 3.0, 'triangle', 0.075, t, 0.09, 950);
      }
    }

    if (style === 'marimba') {
      if (idx % 8 === 0) this._musicTone(midiHz(root), cfg.step * 3, 'triangle', 0.06, t, 0.01, 1100);
      if (this.sceneKey === 'living' && (idx === 6 || idx === 19 || idx === 27)) {
        var b = 2600 + (idx % 3) * 300;
        this._ambTone(b, 0.1, 'sine', 0.015, t, 0.02, b * 1.35);
        this._ambTone(b * 1.05, 0.09, 'sine', 0.012, t + 0.13, 0.02, b * 1.4);
        this._ambTone(b * 0.95, 0.12, 'sine', 0.011, t + 0.27, 0.02, b * 1.3);
      }
      if (this.sceneKey === 'play' && (idx === 10 || idx === 22)) {
        this._ambTone(1568, 0.12, 'sine', 0.018, t, 0.02, 2093);
        this._ambTone(2093, 0.16, 'sine', 0.016, t + 0.14, 0.02, 2637);
      }
    } else if (style === 'bells') {
      if (idx % 8 === 0) this._musicTone(midiHz(root + 12), cfg.step * 3, 'triangle', 0.045, t, 0.01, 1500);
      if (idx % 16 === 7) this._ambTone(880, 0.09, 'sine', 0.014, t, 0.01, 580);
    } else if (style === 'chime') {
      if (idx % 8 === 0) this._musicTone(midiHz(root + 12), cfg.step * 2.2, 'triangle', 0.05, t, 0.01, 1600);
      if (this.sceneKey === 'bath' && idx % 8 === 3) {
        this._ambTone(820, 0.09, 'sine', 0.014, t, 0.01, 510);
        this._ambTone(990, 0.07, 'sine', 0.011, t + 0.11, 0.01, 620);
      }
    } else {
      if (idx % 8 === 0) {
        var chord = [0, 4, 7];
        for (var i = 0; i < chord.length; i++) {
          this._musicTone(midiHz(root + 12 + chord[i]), cfg.step * 7.2, 'sine', 0.02, t, 0.8);
        }
      }
      if (idx === 5 || idx === 13 || idx === 21 || idx === 29) {
        for (var c = 0; c < 3; c++) this._ambTone(4200, 0.035, 'sine', 0.009, t + c * 0.075, 0.005);
      }
    }
  };

  /* ---------- sound effects ---------- */

  AudioManager.prototype._sfxReady = function () {
    return !!this.ctx && this.settings.sfx && !this.settings.muted;
  };

  AudioManager.prototype.playBell = function (freq) {
    if (!this._sfxReady() || !freq) return;
    var t = this.ctx.currentTime, d = this.sfxGain;
    this._tone({ freq: freq, dur: 0.9, type: 'sine', vol: 0.14, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 4, dur: 0.3, type: 'sine', vol: 0.035, when: t, dest: d, attack: 0.003 });
  };

  AudioManager.prototype.playSfx = function (name) {
    if (!this.ctx || !this.settings.sfx || this.settings.muted) return;
    var now = performance.now();
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 110) return;
    this.lastPlayed[name] = now;
    var d = this.sfxGain;
    switch (name) {
      case 'pop':
        this._tone({ freq: 540, freqEnd: 160, dur: 0.13, type: 'sine', vol: 0.17, dest: d, attack: 0.005 });
        this._noise({ dur: 0.06, vol: 0.06, filterType: 'bandpass', freq: 1500, q: 1.2, dest: d, attack: 0.005 });
        break;
      case 'sparkle':
        [1568, 2093, 2637].forEach(function (f, i) {
          this._tone({ freq: f, dur: 0.5, type: 'sine', vol: 0.06, delay: i * 0.06, dest: d, attack: 0.008 });
        }, this);
        break;
      case 'twinkle':
        this._tone({ freq: 2637, dur: 0.4, type: 'sine', vol: 0.055, dest: d, attack: 0.01 });
        this._tone({ freq: 3136, dur: 0.45, delay: 0.08, type: 'sine', vol: 0.045, dest: d, attack: 0.01 });
        break;
      case 'boing':
        this._tone({ freq: 190, freqEnd: 540, dur: 0.26, type: 'sine', vol: 0.15, dest: d, attack: 0.015 });
        this._tone({ freq: 540, freqEnd: 340, dur: 0.18, delay: 0.15, type: 'sine', vol: 0.06, dest: d, attack: 0.015 });
        break;
      case 'soft':
        this._tone({ freq: 392, dur: 0.32, type: 'sine', vol: 0.08, dest: d, attack: 0.03, filterFreq: 1000 });
        this._tone({ freq: 493.88, dur: 0.4, delay: 0.14, type: 'sine', vol: 0.07, dest: d, attack: 0.03, filterFreq: 1000 });
        break;
      case 'chew':
        for (var i = 0; i < 3; i++) {
          this._noise({ dur: 0.07, delay: i * 0.16, vol: 0.13, filterType: 'lowpass', freq: 620, dest: d, attack: 0.008 });
          this._tone({ freq: 300 - i * 30, freqEnd: 180, dur: 0.09, delay: i * 0.16, type: 'sine', vol: 0.05, dest: d, attack: 0.008 });
        }
        break;
      case 'gulp':
        this._tone({ freq: 320, freqEnd: 760, dur: 0.3, type: 'sine', vol: 0.12, dest: d, attack: 0.03 });
        this._tone({ freq: 640, freqEnd: 980, dur: 0.22, delay: 0.12, type: 'sine', vol: 0.06, dest: d, attack: 0.03 });
        break;
      case 'splash':
        this._noise({ dur: 0.3, vol: 0.14, filterType: 'lowpass', freq: 1100, freqEnd: 380, dest: d, attack: 0.008 });
        this._tone({ freq: 900, freqEnd: 440, dur: 0.16, type: 'sine', vol: 0.07, dest: d, attack: 0.006 });
        break;
      case 'bubblePop':
        this._tone({ freq: 620, freqEnd: 1240, dur: 0.08, type: 'sine', vol: 0.13, dest: d, attack: 0.004 });
        this._noise({ dur: 0.04, vol: 0.05, filterType: 'highpass', freq: 3000, dest: d, attack: 0.003 });
        break;
      case 'squeak':
        this._tone({ freq: 920, freqEnd: 1450, dur: 0.13, type: 'sine', vol: 0.1, dest: d, attack: 0.01 });
        break;
      case 'whir':
        this._noise({ dur: 0.55, vol: 0.09, filterType: 'bandpass', freq: 900, freqEnd: 2400, q: 1.6, dest: d, attack: 0.05 });
        break;
      case 'yawn':
        this._tone({ freq: 520, freqEnd: 240, dur: 0.38, type: 'sine', vol: 0.055, dest: d, attack: 0.06, filterFreq: 900 });
        break;
      case 'stretch':
        this._tone({ freq: 380, freqEnd: 720, dur: 0.32, type: 'sine', vol: 0.08, dest: d, attack: 0.05 });
        break;
      case 'rustle':
        for (var r = 0; r < 3; r++) {
          this._noise({ dur: 0.05, delay: r * 0.045, vol: 0.05, filterType: 'highpass', freq: 2600, dest: d, attack: 0.004 });
        }
        break;
      default:
        this._tone({ freq: 620, freqEnd: 920, dur: 0.15, type: 'sine', vol: 0.11, dest: d, attack: 0.012 });
    }
  };

  AudioManager.prototype.playBlockClick = function (combo) {
    if (!this._sfxReady()) return;
    var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    var f = scale[Math.abs(combo || 0) % scale.length];
    var t = this.ctx.currentTime, d = this.sfxGain;
    this._tone({ freq: f, dur: 0.14, type: 'triangle', vol: 0.13, when: t, dest: d, attack: 0.004 });
    this._noise({ dur: 0.04, vol: 0.05, filterType: 'bandpass', freq: 2200, q: 1.2, when: t, dest: d, attack: 0.003 });
  };

  /* ---------- Indonesian narration (clip first, TTS fallback) ---------- */

  AudioManager.prototype._stopSpeech = function () {
    if (this.clipPlayer) {
      try { this.clipPlayer.pause(); this.clipPlayer.currentTime = 0; } catch (e) {}
    }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
  };

  AudioManager.prototype._speakTts = function (text) {
    if (!this.settings.voice || this.settings.muted || !text) return;
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = 0.92;
      u.pitch = 1.08;
      u.volume = clamp(this._masterLevel() * this.settings.voiceVolume, 0, 1);
      var voices = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('id') === 0) { u.voice = voices[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  AudioManager.prototype.speak = function (key, text) {
    if (!this.ctx) return; // audio starts only after the first gesture
    if (!this.settings.voice || this.settings.muted || !key) return;
    this._stopSpeech();
    this.duckMusic(1500);
    var self = this;
    if (RECORDED[key]) {
      try {
        if (!this.clipPlayer) {
          this.clipPlayer = new Audio();
          this.clipPlayer.preload = 'auto';
        }
        this.clipPlayer.src = 'assets/voice/' + key + '.mp3';
        this.clipPlayer.volume = clamp(this._masterLevel() * this.settings.voiceVolume, 0, 1);
        var p = this.clipPlayer.play();
        if (p && p.catch) p.catch(function () { self._speakTts(text); });
      } catch (e) {
        this._speakTts(text);
      }
    } else {
      this._speakTts(text || key);
    }
  };

  /* ---------- Phoebi's own voice ---------- */

  AudioManager.prototype.playMascotVoice = function () {
    if (!this.settings.sfx || this.settings.muted) return;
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
      this.mascotAudio.volume = clamp(this._masterLevel() * this.settings.sfxVolume, 0, 1);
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
    if (!this.ctx || !this.settings.sfx || this.settings.muted) return;
    this._tone({ freq: 640, freqEnd: 980, dur: 0.15, type: 'triangle', vol: 0.11, dest: this.sfxGain, attack: 0.02 });
    this._tone({ freq: 760, freqEnd: 1180, dur: 0.17, delay: 0.16, type: 'triangle', vol: 0.11, dest: this.sfxGain, attack: 0.02 });
  };

  window.WXAudio = new AudioManager();
})();
