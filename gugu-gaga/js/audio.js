/* ============================================================
   Gugu Gaga – central Audio Manager
   One manager for: background music, sound effects, ambient,
   the teacher's voice-over, and Gugu Gaga's own voice.

   Voice-over strategy (in priority order):
   1. Recorded MP3 clips in assets/voice/<letter>.mp3
      (probed lazily, cached; missing file = silent fallback)
   2. Web Speech API in id-ID (rate from Parent Corner)
   Music ducks automatically while any voice-over plays, and a
   new utterance always stops the previous one — never overlap.
   ============================================================ */
(function () {
  'use strict';

  var MASCOT_URL = 'https://www.myinstants.com/media/sounds/cute-gugu-gaga.mp3';
  var PHRASE_DIR = 'assets/voice/';
  var SETTINGS_KEY = 'gugu-gaga-settings-v1';
  var MAX_VOICES = 7;

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* Gentle original loops. 0 = rest. Chords change every 8 steps. */
  var SCENES = {
    home:     { step: 0.42, roots: [48, 43, 45, 41], melody: [72,0,76,79, 81,79,76,74, 72,74,76,79, 84,81,79,76, 74,76,79,81, 79,76,74,72, 76,74,71,72, 74,0,0,0] },
    az:       { step: 0.36, roots: [48, 41, 43, 48], melody: [72,76,79,84, 81,79,76,79, 77,81,84,81, 79,76,74,76, 72,76,79,84, 86,84,81,79, 81,79,76,74, 72,0,0,0] },
    apple:    { step: 0.46, roots: [45, 41, 48, 43], melody: [69,0,72,76, 79,76,72,69, 71,0,74,76, 79,0,76,0, 74,76,79,84, 81,79,76,74, 72,69,67,69, 72,0,0,0] },
    ocean:    { step: 0.55, roots: [50, 43, 45, 38], melody: [74,0,77,81, 79,77,74,72, 74,0,78,81, 79,77,74,71, 72,74,77,79, 81,79,77,74, 72,74,71,0, 69,0,0,0] },
    garden:   { step: 0.42, roots: [43, 45, 48, 41], melody: [67,71,74,79, 76,74,71,67, 69,72,76,79, 76,74,71,69, 67,71,74,79, 81,79,76,74, 71,74,71,67, 69,0,0,0] },
    icecream: { step: 0.40, roots: [48, 41, 45, 43], melody: [76,79,83,79, 81,79,76,79, 83,86,83,79, 81,79,77,76, 79,81,83,84, 83,81,79,81, 79,76,79,0, 76,0,0,0] },
    torch:    { step: 0.58, roots: [41, 48, 43, 45], melody: [65,69,72,77, 76,72,69,65, 67,70,74,77, 76,74,72,70, 69,72,76,77, 79,77,76,74, 72,69,67,69, 65,0,0,0] }
  };

  function loadSettings() {
    var s = { volume: 0.8, music: true, sfx: true, voice: true, rate: 0.92 };
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number') s.volume = clamp(p.volume, 0, 1);
        s.music = p.music !== false; s.sfx = p.sfx !== false; s.voice = p.voice !== false;
        if (typeof p.rate === 'number') s.rate = clamp(p.rate, 0.6, 1.1);
      }
    } catch (e) {}
    return s;
  }

  function AudioManager() {
    this.settings = loadSettings();
    this.ctx = null;
    this.master = null; this.musicGain = null; this.sfxGain = null; this.ambGain = null;
    this.noiseBuffer = null;
    this.activeVoices = 0;
    this.lastPlayed = {};
    this.sceneKey = 'home';
    this.musicTimer = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.ducked = false;
    this.ambientNodes = [];
    this.ambientTimer = null;
    this.screenPaused = false;
    /* speech */
    this.speechToken = 0;
    this.clipCache = {}; /* path -> true/false known */
    this.voiceAudio = null;
    this.ttsVoice = null;
    this.mascotAudio = null;
    this.mascotBroken = false;
    this.lastMascotAt = 0;
    var self = this;
    document.addEventListener('visibilitychange', function () {
      if (!self.ctx) return;
      if (document.hidden) { self.ctx.suspend().catch(function () {}); }
      else if (!self.screenPaused) { self.ctx.resume().catch(function () {}); }
    });
    if ('speechSynthesis' in window) {
      var pick = function () { self._pickTtsVoice(); };
      if (window.speechSynthesis.getVoices) {
        pick();
        window.speechSynthesis.addEventListener('voiceschanged', pick);
      }
    }
  }

  AudioManager.prototype._pickTtsVoice = function () {
    if (!('speechSynthesis' in window)) return;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if (/^id/i.test(voices[i].lang)) { this.ttsVoice = voices[i]; return; }
    }
    this.ttsVoice = voices.length ? voices[0] : null;
  };

  /* ---------- lifecycle & settings ---------- */

  AudioManager.prototype.ensure = function () {
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.settings.volume * 0.9;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = this._musicLevel();
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 0.9; this.sfxGain.connect(this.master);
      this.ambGain = this.ctx.createGain(); this.ambGain.gain.value = 0.8; this.ambGain.connect(this.master);
      var len = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var data = this.noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.nextNoteTime = this.ctx.currentTime + 0.08;
      this.screenPaused = false;
      this._startScheduler();
      this._startAmbient(this.sceneKey);
      this._preloadKnownClips();
    }
    if (this.ctx.state === 'suspended' && !this.screenPaused) this.ctx.resume().catch(function () {});
    return true;
  };

  AudioManager.prototype._musicLevel = function () {
    if (!this.settings.music) return 0;
    return this.ducked ? 0.11 : 0.42;
  };

  AudioManager.prototype._applyMusicGain = function () {
    if (this.ctx) this.musicGain.gain.setTargetAtTime(this._musicLevel(), this.ctx.currentTime, 0.15);
  };

  AudioManager.prototype._save = function () {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (e) {}
  };

  AudioManager.prototype.setVolume = function (v) {
    this.settings.volume = clamp(v, 0, 1); this._save();
    if (this.ctx) this.master.gain.setTargetAtTime(this.settings.volume * 0.9, this.ctx.currentTime, 0.03);
    if (this.voiceAudio) this.voiceAudio.volume = this._voiceLevel();
    if (this.mascotAudio) this.mascotAudio.volume = this._voiceLevel();
  };

  AudioManager.prototype.setMusicEnabled = function (on) {
    this.settings.music = !!on; this._save(); this._applyMusicGain();
  };

  AudioManager.prototype.setSfxEnabled = function (on) { this.settings.sfx = !!on; this._save(); };

  AudioManager.prototype.setVoiceEnabled = function (on) {
    this.settings.voice = !!on; this._save();
    if (!on) this.stopSpeech();
  };

  AudioManager.prototype.setRate = function (r) { this.settings.rate = clamp(r, 0.6, 1.05); this._save(); };

  AudioManager.prototype.setScene = function (key) {
    if (!SCENES[key]) key = 'home';
    this.sceneKey = key;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.1;
      this._stopAmbient();
      if (!this.screenPaused) this._startAmbient(key);
    }
  };

  AudioManager.prototype.pauseAll = function () {
    this.screenPaused = true;
    this._stopScheduler(); this._stopAmbient(); this.stopSpeech();
    if (this.mascotAudio) { try { this.mascotAudio.pause(); } catch (e) {} }
  };

  AudioManager.prototype.resumeAll = function () {
    this.screenPaused = false;
    if (!this.ensure()) return;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this.stepIndex = 0;
    this._startScheduler();
    this._startAmbient(this.sceneKey);
  };

  /* ---------- synth helpers ---------- */

  AudioManager.prototype._tone = function (o) {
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
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack != null ? o.attack : 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    var head = osc;
    if (o.filterFreq) {
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.filterFreq;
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
    var src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.filterType || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 800, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.freqEnd), t + o.dur);
    f.Q.value = o.q != null ? o.q : 0.9;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol != null ? o.vol : 0.12, t + (o.attack != null ? o.attack : 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfxGain);
    this.activeVoices++;
    var self = this, done = false;
    src.onended = function () { if (!done) { done = true; self.activeVoices--; } };
    src.start(t); src.stop(t + o.dur + 0.05);
  };

  /* ---------- music scheduler ---------- */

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
  AudioManager.prototype._playStep = function (cfg, idx, t) {
    var note = cfg.melody[idx];
    if (note) {
      this._tone({ freq: midiHz(note), dur: cfg.step * 1.7, type: 'triangle', vol: 0.15, when: t, dest: this.musicGain, attack: 0.02 });
      this._tone({ freq: midiHz(note) * 2, dur: cfg.step * 1.1, type: 'sine', vol: 0.032, when: t, dest: this.musicGain, attack: 0.02 });
    }
    if (idx % 8 === 0) {
      var root = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];
      this._tone({ freq: midiHz(root), dur: cfg.step * 7.5, type: 'sine', vol: 0.10, when: t, dest: this.musicGain, attack: 0.25 });
      var chord = [0, 4, 7];
      for (var i = 0; i < chord.length; i++)
        this._tone({ freq: midiHz(root + 12 + chord[i]), dur: cfg.step * 7.5, type: 'sine', vol: 0.026, when: t, dest: this.musicGain, attack: 0.4 });
    }
    if (idx % 4 === 0) {
      var root2 = cfg.roots[Math.floor(idx / 8) % cfg.roots.length];
      this._tone({ freq: midiHz(root2 + 7), dur: cfg.step * 1.6, type: 'sine', vol: 0.055, when: t + cfg.step * 2, dest: this.musicGain, attack: 0.03 });
    }
  };

  /* ---------- ambient layer ---------- */

  AudioManager.prototype._startAmbient = function (key) {
    if (!this.ctx) return;
    this._stopAmbient();
    var ctx = this.ctx;
    var src = ctx.createBufferSource(); src.buffer = this.noiseBuffer; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.value = key === 'ocean' ? 380 : 520;
    var g = ctx.createGain();
    var base = key === 'ocean' ? 0.05 : (key === 'torch' ? 0.008 : 0.015);
    g.gain.value = base;
    var lfo = ctx.createOscillator(); lfo.frequency.value = key === 'ocean' ? 0.09 : 0.06;
    var lg = ctx.createGain(); lg.gain.value = base * 0.7;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(this.ambGain);
    src.start(); lfo.start();
    this.ambientNodes = [src, lfo];
    this._scheduleAmbientEvent(key);
  };

  AudioManager.prototype._stopAmbient = function () {
    for (var i = 0; i < this.ambientNodes.length; i++) {
      try { this.ambientNodes[i].stop(); } catch (e) {}
      try { this.ambientNodes[i].disconnect(); } catch (e) {}
    }
    this.ambientNodes = [];
    if (this.ambientTimer) { clearTimeout(this.ambientTimer); this.ambientTimer = null; }
  };

  AudioManager.prototype._scheduleAmbientEvent = function (key) {
    var self = this;
    this.ambientTimer = setTimeout(function () {
      if (!self.ctx || self.screenPaused || document.hidden) { self._scheduleAmbientEvent(key); return; }
      var r = Math.random();
      if (key === 'ocean') {
        if (r < 0.65) self._tone({ freq: 700 + Math.random() * 300, freqEnd: 1600, dur: 0.16, type: 'sine', vol: 0.04, dest: self.ambGain, attack: 0.01 });
        else self._noise({ dur: 1.6, vol: 0.045, filterType: 'lowpass', freq: 500, freqEnd: 220, dest: self.ambGain, attack: 0.7 });
      } else if (key === 'icecream') {
        self._tone({ freq: 2093, dur: 1.2, type: 'sine', vol: 0.035, dest: self.ambGain });
        if (r < 0.5) self._tone({ freq: 2637, dur: 1.0, type: 'sine', vol: 0.025, delay: 0.18, dest: self.ambGain });
      } else if (r < 0.55) {
        for (var i = 0; i < 3; i++) {
          var fq = 2400 + Math.random() * 500;
          self._tone({ freq: fq, freqEnd: fq * 1.35, dur: 0.11, type: 'sine', vol: 0.03, delay: i * 0.17, dest: self.ambGain, attack: 0.02 });
        }
      } else if (r < 0.82) {
        self._noise({ dur: 2.0, vol: 0.03, filterType: 'bandpass', freq: 600, freqEnd: 1100, q: 0.6, dest: self.ambGain, attack: 0.9 });
      } else {
        self._tone({ freq: key === 'apple' ? 784 : 1046, dur: 0.6, type: 'triangle', vol: 0.035, dest: self.ambGain, attack: 0.02 });
      }
      self._scheduleAmbientEvent(key);
    }, 7000 + Math.random() * 8000);
  };

  /* ---------- sound effects ---------- */

  AudioManager.prototype.playSfx = function (name) {
    if (!this.ctx || !this.settings.sfx) return;
    var now = performance.now();
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 130) return;
    this.lastPlayed[name] = now;
    switch (name) {
      case 'pop':
        this._tone({ freq: 520, freqEnd: 150, dur: 0.13, type: 'sine', vol: 0.20, attack: 0.005 });
        this._noise({ dur: 0.08, vol: 0.09, filterType: 'bandpass', freq: 1400, q: 1.2, attack: 0.005 });
        break;
      case 'sparkle':
        [1568, 2093, 2637].forEach(function (f, i) {
          this._tone({ freq: f, dur: 0.5, type: 'sine', vol: 0.08, delay: i * 0.07, attack: 0.008 });
        }, this);
        break;
      case 'boing':
        this._tone({ freq: 180, freqEnd: 540, dur: 0.28, type: 'sine', vol: 0.11, attack: 0.015 });
        this._tone({ freq: 540, freqEnd: 340, dur: 0.22, type: 'sine', vol: 0.05, delay: 0.16, attack: 0.015 });
        break;
      case 'bounce':
        this._tone({ freq: 300, freqEnd: 700, dur: 0.18, type: 'triangle', vol: 0.14, attack: 0.01 });
        this._tone({ freq: 700, freqEnd: 420, dur: 0.16, type: 'triangle', vol: 0.08, delay: 0.14, attack: 0.01 });
        break;
      case 'bubble':
        this._tone({ freq: 720 + Math.random() * 250, freqEnd: 1650, dur: 0.15, type: 'sine', vol: 0.12, attack: 0.008 });
        break;
      case 'chime':
        this._tone({ freq: 1318, dur: 0.9, type: 'sine', vol: 0.10, attack: 0.01 });
        this._tone({ freq: 1760, dur: 0.8, type: 'sine', vol: 0.07, delay: 0.09, attack: 0.01 });
        break;
      case 'whoosh':
        this._noise({ dur: 0.38, vol: 0.11, filterType: 'bandpass', freq: 380, freqEnd: 1500, q: 1.4, attack: 0.07 });
        break;
      case 'bell':
        this._tone({ freq: 2093, dur: 1.3, type: 'sine', vol: 0.09, attack: 0.008 });
        this._tone({ freq: 3136, dur: 0.7, type: 'sine', vol: 0.045, attack: 0.008 });
        break;
      case 'celebration':
        [523, 659, 784, 1046, 1318].forEach(function (f, i) {
          this._tone({ freq: f, dur: 0.55, type: 'triangle', vol: 0.10, delay: i * 0.09, attack: 0.015 });
        }, this);
        break;
      case 'letterPop':
        this._tone({ freq: 480, freqEnd: 140, dur: 0.13, type: 'sine', vol: 0.18, attack: 0.005 });
        [2093, 2637].forEach(function (f, i) {
          this._tone({ freq: f, dur: 0.45, type: 'sine', vol: 0.07, delay: 0.06 + i * 0.07, attack: 0.008 });
        }, this);
        break;
      default:
        this._tone({ freq: 600, freqEnd: 900, dur: 0.16, type: 'sine', vol: 0.10, attack: 0.015 });
        break;
    }
  };

  /* ---------- teacher voice-over (recordings first, TTS fallback) ---------- */

  AudioManager.prototype._voiceLevel = function () { return clamp(this.settings.volume, 0, 1); };

  AudioManager.prototype._probeClip = function (path) {
    var self = this;
    if (path in this.clipCache) return Promise.resolve(this.clipCache[path]);
    if (typeof fetch !== 'function') { this.clipCache[path] = false; return Promise.resolve(false); }
    return fetch(path, { method: 'HEAD' })
      .then(function (r) { self.clipCache[path] = r.ok; return r.ok; })
      .catch(function () { self.clipCache[path] = false; return false; });
  };

  AudioManager.prototype._preloadKnownClips = function () {
    var self = this;
    ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'].forEach(function (l) { self._probeClip(PHRASE_DIR + l + '.mp3'); });
    self._probeClip(PHRASE_DIR + 'vowel-e.mp3');
  };

  AudioManager.prototype._setDuck = function (on) {
    if (this.ducked === on) return;
    this.ducked = on;
    this._applyMusicGain();
  };

  AudioManager.prototype.stopSpeech = function () {
    this.speechToken++;
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (this.voiceAudio) { try { this.voiceAudio.pause(); } catch (e) {} }
    this._setDuck(false);
  };

  /* entry: {letter, say, word, clip} · kind: 'phrase' | 'word'
     onDone (optional) fires once when this utterance finishes —
     recording ended, TTS ended, or the safety timeout elapsed.
     It never fires if the speech is interrupted (new phrase or
     stopSpeech), and it does not fire while voice is disabled. */
  AudioManager.prototype.speak = function (entry, kind, onDone) {
    var token = ++this.speechToken;
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (this.voiceAudio) { try { this.voiceAudio.pause(); } catch (e) {} }
    if (!this.settings.voice) { this._setDuck(false); return; }
    this._setDuck(true);
    var self = this;
    var text = kind === 'word' ? entry.word + '!' : entry.say + ' untuk ' + entry.word + '!';
    var clipPath = entry.clip || null;

    function finish() {
      if (token === self.speechToken) {
        self._setDuck(false);
        if (onDone) onDone();
      }
    }
    function speakText() {
      if (token !== self.speechToken) return;
      self._speakTts(text, finish);
    }

    if (clipPath) {
      this._probeClip(clipPath).then(function (exists) {
        if (token !== self.speechToken) return;
        if (!exists) { speakText(); return; }
        try {
          if (!self.voiceAudio) self.voiceAudio = new Audio();
          var va = self.voiceAudio;
          va.volume = self._voiceLevel();
          va.onended = finish;
          va.onerror = function () { self.clipCache[clipPath] = false; speakText(); };
          va.src = clipPath;
          var p = va.play();
          if (p && p.catch) p.catch(function () { speakText(); });
        } catch (e) { speakText(); }
      }, speakText);
    } else {
      speakText();
    }
  };

  AudioManager.prototype._speakTts = function (text, onDone) {
    var finish = onDone || function () {};
    if (!('speechSynthesis' in window)) { finish(); return; }
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = this.settings.rate;
      u.pitch = 1.12;
      if (this.ttsVoice) u.voice = this.ttsVoice;
      var fired = false;
      function done() { if (!fired) { fired = true; finish(); } }
      u.onend = done; u.onerror = done;
      window.speechSynthesis.speak(u);
      /* safety: never leave music ducked forever if events don't fire */
      setTimeout(done, 6000);
    } catch (e) { finish(); }
  };

  /* ---------- Gugu Gaga's own voice ---------- */

  AudioManager.prototype.playMascotVoice = function () {
    if (!this.settings.voice) { this._mascotFallback(); return; }
    var now = performance.now();
    if (now - this.lastMascotAt < 900) return;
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
      this.mascotAudio.volume = this._voiceLevel();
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
    /* two happy "gu-gu" chirps if the clip cannot load */
    if (!this.ctx || !this.settings.sfx) return;
    this._tone({ freq: 620, freqEnd: 950, dur: 0.16, type: 'triangle', vol: 0.13, attack: 0.02 });
    this._tone({ freq: 720, freqEnd: 1150, dur: 0.2, type: 'triangle', vol: 0.13, delay: 0.18, attack: 0.02 });
  };

  window.GuguAudio = new AudioManager();
})();
