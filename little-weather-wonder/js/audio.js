/* ============================================================
   Little Weather Wonder – central Audio Manager
   Separate channels: background music, weather SFX/ambience,
   and Indonesian narration. Web Audio synthesis for music and
   effects (no downloads, no broken files); recorded MP3 clips
   for core narration with id-ID speechSynthesis fallback.
   Music ducks while narration plays. Audio starts only after
   the first user gesture. No thunder, ever.
   ============================================================ */
(function () {
  'use strict';

  var MASCOT_URL = 'https://www.myinstants.com/media/sounds/cute-gugu-gaga.mp3';
  var SETTINGS_KEY = 'little-weather-wonder-settings-v1';
  var MAX_VOICES = 36;
  var RECORDED = { matahari: 1, hujan: 1, titik: 1, angin: 1, pelangi: 1, merah: 1, kuning: 1, biru: 1, bulan: 1, bintang: 1 };

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* One BGM character per world. 0 = rest. */
  var SCENES = {
    sunny:   { step: 0.42, style: 'marimba',    level: 1.0,  roots: [48, 43, 41, 45], melody: [72,76,79,81, 79,76,74,76, 72,74,76,79, 81,84,81,79, 76,79,81,79, 76,74,72,74, 76,0,74,0, 72,0,0,0] },
    rainy:   { step: 0.52, style: 'pianoSoft',  level: 0.85, roots: [45, 41, 43, 48], melody: [69,72,76,74, 72,69,67,69, 72,74,76,79, 76,74,72,69, 67,69,72,74, 72,69,67,64, 69,0,67,0, 64,0,0,0] },
    windy:   { step: 0.46, style: 'bells',      level: 0.9,  roots: [43, 48, 41, 45], melody: [67,71,74,79, 74,71,67,71, 72,76,79,76, 72,74,71,69, 67,71,74,76, 79,81,79,76, 74,71,69,67, 69,0,0,0] },
    rainbow: { step: 0.40, style: 'chime',      level: 1.0,  roots: [48, 41, 43, 45], melody: [72,76,79,84, 86,84,79,76, 77,81,84,81, 79,76,74,76, 72,76,79,84, 88,84,81,79, 76,79,81,79, 76,74,72,0] },
    night:   { step: 0.62, style: 'lullaby',    level: 0.62, roots: [41, 45, 43, 48], melody: [65,69,72,69, 65,69,72,74, 72,69,65,64, 65,69,67,69, 65,67,69,72, 74,72,69,67, 65,0,64,0, 65,0,0,0] }
  };

  function loadSettings() {
    var s = { volume: 0.85, musicVolume: 0.7, sfxVolume: 0.85, voiceVolume: 0.9, music: true, sfx: true, voice: true };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number') s.volume = clamp(p.volume, 0, 1);
        if (typeof p.musicVolume === 'number') s.musicVolume = clamp(p.musicVolume, 0, 1);
        if (typeof p.sfxVolume === 'number') s.sfxVolume = clamp(p.sfxVolume, 0, 1);
        if (typeof p.voiceVolume === 'number') s.voiceVolume = clamp(p.voiceVolume, 0, 1);
        s.music = p.music !== false; s.sfx = p.sfx !== false; s.voice = p.voice !== false;
      }
    } catch (e) {}
    return s;
  }

  function AudioManager() {
    this.settings = loadSettings();
    this.ctx = null;
    this.master = null; this.compressor = null;
    this.musicGain = null; this.sfxGain = null; this.weatherGain = null;
    this.noiseBuffer = null;
    this.activeVoices = 0;
    this.lastPlayed = {};
    this.sceneKey = 'sunny';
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
    this.ambNodes = [];
    this.ambGainNode = null;
    this.rainGainNode = null;
    this.windGainNode = null;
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
      this.weatherGain = this.ctx.createGain(); this.weatherGain.connect(this.master);
      var len = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var data = this.noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this.screenPaused = false;
      this._applyGains(true);
      this._setAmbient(this.sceneKey);
      this._startScheduler();
    }
    if (this.ctx.state === 'suspended' && !this.screenPaused) this.ctx.resume().catch(function () {});
    return true;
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
      [this.master, this.settings.volume * 0.95],
      [this.musicGain, this._musicLevel()],
      [this.sfxGain, this.settings.sfx ? this.settings.sfxVolume * 0.9 : 0],
      [this.weatherGain, this.settings.sfx ? this.settings.sfxVolume * 0.9 : 0]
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
    if (this.clipPlayer) this.clipPlayer.volume = clamp(s.volume * s.voiceVolume, 0, 1);
    if (this.mascotAudio) this.mascotAudio.volume = clamp(s.volume * s.sfxVolume, 0, 1);
  };
  AudioManager.prototype.setMusicEnabled = function (on) { this.settings.music = !!on; this._save(); this._applyGains(false); };
  AudioManager.prototype.setSfxEnabled = function (on) {
    this.settings.sfx = !!on; this._save(); this._applyGains(false);
    if (this.ctx) this._setAmbient(this.sceneKey);
  };
  AudioManager.prototype.setVoiceEnabled = function (on) {
    this.settings.voice = !!on; this._save();
    if (!on) this._stopSpeech();
  };

  AudioManager.prototype.setScene = function (key) {
    if (!SCENES[key]) key = 'sunny';
    this.sceneKey = key;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.15;
      /* gentle crossfade dip so worlds melt into each other */
      var token = ++this.sceneToken, self = this, t = this.ctx.currentTime;
      try {
        this.musicGain.gain.cancelScheduledValues(t);
        this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), t);
        this.musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.16);
      } catch (e) {}
      setTimeout(function () { if (self.sceneToken === token) self._applyGains(false); }, 220);
      this._setAmbient(key);
    }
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

  /* ---------- continuous weather ambience ---------- */

  AudioManager.prototype._setAmbient = function (scene) {
    this.rainGainNode = null;
    this.windGainNode = null;
    if (!this.ctx || !this.noiseBuffer) return;
    var self = this, ctx = this.ctx, t = ctx.currentTime;
    /* fade out whatever is playing */
    this.ambNodes.forEach(function (n) {
      try { if (n.gain) n.gain.gain.setTargetAtTime(0.0001, t, 0.25); } catch (e) {}
    });
    var old = this.ambNodes;
    this.ambNodes = [];
    if (old.length) setTimeout(function () {
      old.forEach(function (n) {
        try { if (n.src) n.src.stop(); } catch (e) {}
        try { if (n.lfo) n.lfo.stop(); } catch (e) {}
        try { n.src && n.src.disconnect(); } catch (e) {}
      });
    }, 900);
    if (!this.settings.sfx) return;

    function startLoop(type, freq, q, vol, lfoRate, lfoAmt) {
      var src = ctx.createBufferSource(); src.buffer = self.noiseBuffer; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 1.2);
      src.connect(f); f.connect(g); g.connect(self.weatherGain);
      var node = { src: src, gain: g, filter: f, lfo: null };
      if (lfoRate) {
        var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = lfoRate;
        var lg = ctx.createGain(); lg.gain.value = lfoAmt;
        lfo.connect(lg); lg.connect(g.gain);
        lfo.start(t);
        node.lfo = lfo;
      }
      src.start(t);
      self.ambNodes.push(node);
      return node;
    }

    if (scene === 'rainy') {
      var rain = startLoop('lowpass', 950, 0.6, 0.05, 0.13, 0.014);
      this.rainGainNode = rain.gain;
      this.ambGainNode = rain.gain;
    } else if (scene === 'windy') {
      var wind = startLoop('bandpass', 520, 0.8, 0.034, 0.07, 0.02);
      this.windGainNode = wind.gain;
      this.ambGainNode = wind.gain;
    }
    /* sunny / rainbow / night ambience is scheduled sparkle in _playStep */
  };

  AudioManager.prototype.setRainLevel = function (lvl) {
    if (!this.ctx || !this.rainGainNode) return;
    var vols = [0.006, 0.05, 0.085];
    try { this.rainGainNode.gain.setTargetAtTime(vols[lvl] || 0.05, this.ctx.currentTime, 0.4); } catch (e) {}
  };
  AudioManager.prototype.setWindGust = function (strength) {
    if (!this.ctx || !this.windGainNode) return;
    var t = this.ctx.currentTime, self = this;
    try {
      this.windGainNode.gain.setTargetAtTime(0.034 + strength * 0.05, t, 0.15);
      setTimeout(function () {
        if (self.windGainNode) {
          try { self.windGainNode.gain.setTargetAtTime(0.034, self.ctx.currentTime, 0.5); } catch (e) {}
        }
      }, 850);
    } catch (e) {}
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
  AudioManager.prototype._weatherTone = function (freq, dur, type, vol, t, attack, freqEnd) {
    this._tone({ freq: freq, dur: dur, type: type, vol: vol, when: t, dest: this.weatherGain, attack: attack || 0.01, freqEnd: freqEnd });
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
      } else if (style === 'pianoSoft') {
        this._musicTone(freq, cfg.step * 2.6, 'triangle', 0.11, t, 0.01, 1400);
        this._musicTone(freq * 2, cfg.step * 1.0, 'sine', 0.02, t, 0.01);
      } else if (style === 'bells') {
        if (idx % 2 === 0 || idx % 4 === 3) {
          this._musicTone(freq, cfg.step * 2.0, 'sine', 0.085, t, 0.006);
          this._musicTone(freq * 2.76, cfg.step * 0.9, 'sine', 0.02, t, 0.006);
        }
      } else if (style === 'chime') {
        this._musicTone(freq, cfg.step * 1.5, 'sine', 0.105, t, 0.004);
        this._musicTone(freq * 4, cfg.step * 0.45, 'sine', 0.03, t, 0.004);
        if (idx % 4 === 2) this._musicTone(freq * 2, cfg.step * 0.8, 'sine', 0.02, t + cfg.step * 0.45, 0.004);
      } else {
        /* lullaby */
        if (idx % 2 === 0) this._musicTone(freq, cfg.step * 3.0, 'triangle', 0.075, t, 0.09, 950);
      }
    }

    if (style === 'marimba') {
      if (idx % 8 === 0) this._musicTone(midiHz(root), cfg.step * 3, 'triangle', 0.06, t, 0.01, 1100);
      if (idx % 16 === 14 && note) this._musicTone(midiHz(note) * 2, cfg.step, 'sine', 0.03, t, 0.01);
      if (idx === 6 || idx === 19 || idx === 27) {
        var b = 2600 + (idx % 3) * 300;
        this._weatherTone(b, 0.1, 'sine', 0.016, t, 0.02, b * 1.35);
        this._weatherTone(b * 1.05, 0.09, 'sine', 0.013, t + 0.13, 0.02, b * 1.4);
        this._weatherTone(b * 0.95, 0.12, 'sine', 0.012, t + 0.27, 0.02, b * 1.3);
      }
    } else if (style === 'pianoSoft') {
      if (idx % 4 === 0) this._musicTone(midiHz(root), cfg.step * 3.6, 'triangle', 0.07, t, 0.02, 800);
      if (idx % 8 === 0) this._musicTone(midiHz(root + 19), cfg.step * 6, 'sine', 0.03, t, 0.1);
    } else if (style === 'bells') {
      if (idx % 8 === 0) this._musicTone(midiHz(root + 12), cfg.step * 7, 'sine', 0.028, t, 0.35);
    } else if (style === 'chime') {
      if (idx % 8 === 0) this._musicTone(midiHz(root + 12), cfg.step * 2.2, 'triangle', 0.05, t, 0.01, 1600);
    } else {
      if (idx % 8 === 0) {
        var chord = [0, 4, 7];
        for (var i = 0; i < chord.length; i++) {
          this._musicTone(midiHz(root + 12 + chord[i]), cfg.step * 7.2, 'sine', 0.02, t, 0.8);
        }
      }
      if (idx === 5 || idx === 13 || idx === 21 || idx === 29) {
        for (var c = 0; c < 3; c++) {
          this._weatherTone(4200, 0.035, 'sine', 0.01, t + c * 0.075, 0.005);
        }
      }
    }
  };

  /* ---------- weather & UI sound effects ---------- */

  AudioManager.prototype._sfxReady = function () {
    return !!this.ctx && this.settings.sfx;
  };

  AudioManager.prototype.playBell = function (freq) {
    if (!this._sfxReady() || !freq) return;
    this.duckMusic(800);
    var t = this.ctx.currentTime, d = this.sfxGain;
    this._tone({ freq: freq, dur: 1.15, type: 'triangle', vol: 0.15, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 2.76, dur: 0.6, type: 'sine', vol: 0.05, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 5.4, dur: 0.28, type: 'sine', vol: 0.02, when: t, dest: d, attack: 0.003 });
  };

  AudioManager.prototype.playSunChime = function () {
    if (!this._sfxReady()) return;
    this.duckMusic(900);
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) this.playBellAt(notes[i], i * 0.07);
  };
  AudioManager.prototype.playBellAt = function (freq, delay) {
    var t = this.ctx.currentTime + (delay || 0), d = this.sfxGain;
    this._tone({ freq: freq, dur: 1.0, type: 'triangle', vol: 0.13, when: t, dest: d, attack: 0.003 });
    this._tone({ freq: freq * 2.76, dur: 0.5, type: 'sine', vol: 0.04, when: t, dest: d, attack: 0.003 });
  };

  AudioManager.prototype.playDroplet = function (stepIdx) {
    if (!this._sfxReady()) return;
    var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    var f = scale[Math.abs(stepIdx || 0) % scale.length];
    var t = this.ctx.currentTime, d = this.sfxGain;
    this._tone({ freq: f, freqEnd: f * 0.55, dur: 0.18, type: 'sine', vol: 0.18, when: t, dest: d, attack: 0.004 });
    this._tone({ freq: f * 2, freqEnd: f * 1.2, dur: 0.1, type: 'sine', vol: 0.05, when: t, dest: d, attack: 0.004 });
  };

  AudioManager.prototype.playRainbowNote = function (idx) {
    if (!this._sfxReady()) return;
    var scale = [72, 74, 76, 79, 81, 84];
    this.playBell(midiHz(scale[Math.abs(idx || 0) % scale.length]));
  };

  AudioManager.prototype.playCoinArp = function () {
    if (!this._sfxReady()) return;
    this.duckMusic(900);
    var notes = [1046.5, 1174.66, 1318.51, 1567.98];
    for (var i = 0; i < notes.length; i++) this.playBellAt(notes[i], i * 0.08);
  };

  AudioManager.prototype.playGlow = function () {
    if (!this._sfxReady()) return;
    var t = this.ctx.currentTime, d = this.sfxGain;
    this._tone({ freq: 700, freqEnd: 1450, dur: 0.28, type: 'sine', vol: 0.07, when: t, dest: d, attack: 0.02 });
    this._tone({ freq: 2100, freqEnd: 2900, dur: 0.2, type: 'sine', vol: 0.025, when: t, dest: d, attack: 0.02 });
  };

  AudioManager.prototype.playBird = function () {
    if (!this._sfxReady()) return;
    var base = 2700 + Math.random() * 600, d = this.sfxGain;
    for (var i = 0; i < 3; i++) {
      this._tone({ freq: base, freqEnd: base * 1.38, dur: 0.12, type: 'sine', vol: 0.08, delay: i * 0.17, dest: d, attack: 0.02 });
    }
  };

  AudioManager.prototype.playOwl = function () {
    if (!this._sfxReady()) return;
    var d = this.sfxGain;
    this._tone({ freq: 392, freqEnd: 330, dur: 0.2, type: 'sine', vol: 0.11, dest: d, attack: 0.03, filterFreq: 900 });
    this._tone({ freq: 392, freqEnd: 320, dur: 0.26, delay: 0.24, type: 'sine', vol: 0.1, dest: d, attack: 0.03, filterFreq: 900 });
  };

  AudioManager.prototype.playFrog = function () {
    if (!this._sfxReady()) return;
    var d = this.sfxGain;
    this._tone({ freq: 150, freqEnd: 92, dur: 0.13, type: 'sawtooth', vol: 0.05, dest: d, attack: 0.01, filterFreq: 650 });
    this._tone({ freq: 165, freqEnd: 98, dur: 0.15, delay: 0.17, type: 'sawtooth', vol: 0.045, dest: d, attack: 0.01, filterFreq: 650 });
  };

  AudioManager.prototype.playSfx = function (name) {
    if (!this.ctx || !this.settings.sfx) return;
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
      case 'whoosh':
        this._noise({ dur: 0.42, vol: 0.11, filterType: 'bandpass', freq: 380, freqEnd: 1500, q: 1.3, dest: d, attack: 0.07 });
        break;
      case 'rustle':
        for (var i = 0; i < 3; i++) {
          this._noise({ dur: 0.05, delay: i * 0.045, vol: 0.055, filterType: 'highpass', freq: 2600, dest: d, attack: 0.004 });
        }
        break;
      case 'poof':
        this._noise({ dur: 0.2, vol: 0.11, filterType: 'lowpass', freq: 720, dest: d, attack: 0.03 });
        this._tone({ freq: 300, freqEnd: 170, dur: 0.16, type: 'sine', vol: 0.05, dest: d, attack: 0.02 });
        break;
      case 'splash':
        this._noise({ dur: 0.28, vol: 0.15, filterType: 'lowpass', freq: 980, freqEnd: 320, dest: d, attack: 0.006 });
        this._tone({ freq: 880, freqEnd: 420, dur: 0.16, type: 'sine', vol: 0.08, dest: d, attack: 0.005 });
        break;
      default:
        this._tone({ freq: 620, freqEnd: 920, dur: 0.15, type: 'sine', vol: 0.11, dest: d, attack: 0.012 });
    }
  };

  /* ---------- Indonesian narration (clip first, TTS fallback) ---------- */

  AudioManager.prototype._stopSpeech = function () {
    if (this.clipPlayer) {
      try { this.clipPlayer.pause(); this.clipPlayer.currentTime = 0; } catch (e) {}
    }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
  };

  AudioManager.prototype._speakTts = function (text) {
    if (!this.settings.voice || !text) return;
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = 0.92;
      u.pitch = 1.08;
      u.volume = clamp(this.settings.volume * this.settings.voiceVolume, 0, 1);
      var voices = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('id') === 0) { u.voice = voices[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  AudioManager.prototype.speak = function (key, text) {
    if (!this.settings.voice || !key) return;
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
        this.clipPlayer.volume = clamp(this.settings.volume * this.settings.voiceVolume, 0, 1);
        var p = this.clipPlayer.play();
        if (p && p.catch) p.catch(function () { self._speakTts(text); });
      } catch (e) {
        this._speakTts(text);
      }
    } else {
      this._speakTts(text || key);
    }
  };

  /* ---------- Goo Goo Gaga's own voice ---------- */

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
    if (!this.ctx || !this.settings.sfx) return;
    this._tone({ freq: 640, freqEnd: 980, dur: 0.15, type: 'triangle', vol: 0.11, dest: this.sfxGain, attack: 0.02 });
    this._tone({ freq: 760, freqEnd: 1180, dur: 0.17, delay: 0.16, type: 'triangle', vol: 0.11, dest: this.sfxGain, attack: 0.02 });
  };

  window.WXAudio = new AudioManager();
})();
