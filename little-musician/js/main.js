/* ============================================================
   Little Musician – Phoebi Chubi's Musical Playground
   Free-play music for 12–24 months: tap + swipe only.
   Five worlds (piano, drums, xylophone, garden, dance),
   Phoebi always beside the child, celebrating every sound.
   ============================================================ */
(function () {
  'use strict';

  var Audio = window.LittleMusicianAudio;
  var DATA = window.LM_DATA;
  var ART = DATA.ART;
  var EXPR_DIR = '../assets/phoebi/';
  var DANCE_CLASSES = ['dance-bounce', 'dance-side', 'dance-spin', 'dance-wave', 'dance-jump'];
  var NOTE_CHARS = ['♪', '♫', '♩', '★', '♥'];
  var PALETTE = ['#FF6B8A', '#FF9F43', '#FFD93D', '#57C96B', '#3FB8CC', '#9B7BFF'];

  function $(id) { return document.getElementById(id); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var homeScreen = $('homeScreen');
  var playScreen = $('playScreen');
  var stage = $('stage');
  var decorLayer = $('decorLayer');
  var playLayer = $('playLayer');
  var fxLayer = $('fxLayer');
  var homeFx = $('homeFx');
  var homePhoebi = $('homePhoebi');
  var homePhoebiImg = homePhoebi ? homePhoebi.querySelector('img') : null;
  var phoebiWrap = $('phoebiWrap');
  var phoebiBody = $('phoebiBody');
  var phoebiImg = $('phoebiImg');
  var dockBtns = Array.prototype.slice.call(document.querySelectorAll('.dock-btn'));

  var mode = 'home';
  var currentWorld = 'piano';
  var started = false;
  var exprIndex = 0;
  var danceIndex = 0;
  var danceToken = 0;
  var bongoSide = 0;
  var lastInteraction = Date.now();
  var activePointers = {};
  var homeReturnTimer = null;

  /* ---------------- helpers ---------------- */

  function ensureAudio() {
    if (Audio.ensure()) started = true;
  }
  function touch() { lastInteraction = Date.now(); }
  function restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function setStageExpression(name) {
    if (phoebiImg) phoebiImg.src = EXPR_DIR + name + '.png';
  }
  function preloadExpressions() {
    DATA.EXPRESSIONS.forEach(function (n) { var im = new Image(); im.src = EXPR_DIR + n + '.png'; });
  }

  function spawnParticles(layer, x, y, opts) {
    if (!layer) return;
    opts = opts || {};
    var chars = opts.chars || NOTE_CHARS;
    var count = opts.count || 10;
    var spread = opts.spread || 110;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'particle';
      s.textContent = pick(chars);
      var size = opts.sizeMin && opts.sizeMax ? rand(opts.sizeMin, opts.sizeMax) : rand(18, 30);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.fontSize = size + 'px';
      s.style.color = pick(opts.colors || PALETTE);
      layer.appendChild(s);
      var dx = rand(-spread, spread);
      var dy = rand(-spread * 0.7, spread * 0.25) - (opts.rise || 40);
      if (s.animate) {
        s.animate([
          { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1.15) rotate(' + rand(-70, 70) + 'deg)', opacity: 0 }
        ], { duration: rand(650, 1050), easing: 'cubic-bezier(.17,.89,.32,1.28)' });
      }
      (function (node) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1150); })(s);
    }
  }

  function burstAtElement(el, chars, count) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    var x = r.width ? r.left + r.width / 2 : window.innerWidth / 2;
    var y = r.height ? r.top + r.height / 2 : window.innerHeight / 2;
    spawnParticles(fxLayer, x, y, { chars: chars, count: count || 10, spread: Math.max(60, r.width * 0.32) });
  }

  function pressEl(el) {
    if (!el) return;
    el.classList.remove('is-hit');
    void el.offsetWidth;
    el.classList.add('is-hit');
    var token = (parseInt(el.getAttribute('data-hit-token') || '0', 10) + 1);
    el.setAttribute('data-hit-token', String(token));
    setTimeout(function () {
      if (el.getAttribute('data-hit-token') === String(token)) el.classList.remove('is-hit');
    }, 240);
  }

  /* ---------------- Phoebi: expressions & dancing ---------------- */

  function clearDanceClasses() {
    DANCE_CLASSES.forEach(function (c) { phoebiBody.classList.remove(c); });
    phoebiBody.classList.remove('is-dancing');
  }
  function setDanceClass(cls) {
    clearDanceClasses();
    phoebiBody.classList.add('is-dancing');
    phoebiBody.classList.add(cls);
  }
  function cycleDance() {
    danceIndex = (danceIndex + 1) % DANCE_CLASSES.length;
    setDanceClass(DANCE_CLASSES[danceIndex]);
  }
  function tempDance(ms) {
    if (currentWorld === 'dance' && mode === 'play') { cycleDance(); return; }
    var token = ++danceToken;
    setDanceClass(pick(DANCE_CLASSES));
    setTimeout(function () {
      if (token === danceToken && currentWorld !== 'dance') clearDanceClasses();
    }, ms || 950);
  }

  function phobiTapCelebrate(x, y) {
    ensureAudio();
    touch();
    exprIndex = (exprIndex + 1) % DATA.EXPRESSIONS.length;
    setStageExpression(DATA.EXPRESSIONS[exprIndex]);
    if (currentWorld === 'dance' && mode === 'play') cycleDance();
    else { restartAnim(phoebiBody, 'is-jump'); tempDance(900); }
    Audio.playMascotVoice();
    spawnParticles(fxLayer, x, y, { chars: ['♪', '♫', '★', '♥'], count: 14, spread: 120 });
  }

  if (phoebiWrap) {
    phoebiWrap.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      phobiTapCelebrate(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
    });
  }

  if (homePhoebi) {
    homePhoebi.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      ensureAudio();
      touch();
      restartAnim(homePhoebi, 'is-jump');
      Audio.playMascotVoice();
      if (homePhoebiImg) homePhoebiImg.src = EXPR_DIR + 'tertawa.png';
      var r = homePhoebi.getBoundingClientRect();
      spawnParticles(homeFx, (e.clientX || r.left + r.width / 2), (e.clientY || r.top + r.height / 2), { chars: ['♪', '♫', '★', '♥'], count: 14, spread: 130 });
      if (homeReturnTimer) clearTimeout(homeReturnTimer);
      homeReturnTimer = setTimeout(function () {
        if (homePhoebiImg) homePhoebiImg.src = EXPR_DIR + 'senang.png';
      }, 1200);
    });
  }

  /* ---------------- world builders ---------------- */

  function instrumentHTML(attrs, inner, cls, style) {
    return '<div class="instrument ' + (cls || '') + '" role="button" tabindex="0" data-trigger="1" ' + attrs +
      (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>';
  }

  function buildPiano() {
    var h = '<div class="piano-panel" aria-hidden="true"><span>♪</span> Rainbow Steps Piano <span>♫</span></div><div class="piano-world" aria-label="Rainbow steps piano: low notes on the top row, high notes on the bottom row">';
    DATA.PIANO_NOTES.forEach(function (n, i) {
      var dots = '';
      for (var d = 0; d < i + 1; d++) dots += '<i></i>';
      h += '<div class="piano-key instrument" role="button" tabindex="0" aria-label="Piano note ' + n.name + ', step ' + (i + 1) + ' of 8" data-trigger="1" data-trigger-id="piano-' + i + '" data-kind="piano" data-freq="' + n.freq + '" data-step="' + (i + 1) + '" style="--key:' + n.color + ';--step:' + (i + 1) + '">' +
        '<span class="key-steps" aria-hidden="true">' + dots + '</span><span class="key-note">' + n.name + '</span><span class="key-solfege">' + (n.solfege || '') + '</span></div>';
    });
    return h + '</div>';
  }

  function buildXylophone() {
    var h = '<div class="xylo-world" aria-label="Rainbow xylophone ladder: bars get higher from left to right">' +
      '<div class="xylo-decor" aria-hidden="true"><span class="mallet mallet-left"></span><span class="mallet mallet-right"></span></div>';
    DATA.XYLO_NOTES.forEach(function (n, i) {
      h += '<div class="xylo-bar instrument" role="button" tabindex="0" aria-label="Xylophone bar ' + n.name + ', step ' + (i + 1) + ' of 8" data-trigger="1" data-trigger-id="xylo-' + i + '" data-kind="xylophone" data-freq="' + n.freq + '" data-step="' + (i + 1) + '" style="--bar:' + n.color + ';--len:' + n.len + '%">' +
        '<span class="peg" aria-hidden="true"></span><span class="bar-note">' + n.name + '</span><span class="peg" aria-hidden="true"></span></div>';
    });
    return h + '</div>';
  }

  function buildDrums() {
    return '<div class="drums-world">' +
      instrumentHTML('data-trigger-id="drum-big" data-kind="drum" data-sound="big"', ART.bigDrum() + '<span class="instrument-label">Big Drum</span>', 'drum-big', 'left:23%;top:25%;width:min(50vmin,330px)') +
      instrumentHTML('data-trigger-id="drum-bongos" data-kind="drum" data-sound="bongos"', ART.bongos() + '<span class="instrument-label">Bongos</span>', 'drum-bongos', 'left:4%;bottom:calc(var(--dock-h) + 14px);width:min(38vmin,250px)') +
      instrumentHTML('data-trigger-id="drum-tamb" data-kind="drum" data-sound="tambourine"', ART.tambourine() + '<span class="instrument-label">Tambourine</span>', 'drum-tamb', 'left:4%;top:9%;width:min(27vmin,178px)') +
      instrumentHTML('data-trigger-id="drum-cym" data-kind="drum" data-sound="cymbal"', ART.cymbal() + '<span class="instrument-label">Cymbal</span>', 'drum-cymbal', 'left:47%;top:6%;width:min(27vmin,180px)') +
      instrumentHTML('data-trigger-id="drum-hand" data-kind="drum" data-sound="hand"', ART.handDrum() + '<span class="instrument-label">Hand Drum</span>', 'drum-hand', 'right:4%;top:24%;width:min(29vmin,190px)') +
      '</div>';
  }

  function gardenItem(id, sound, art, cls, style, freq) {
    var attrs = 'data-trigger-id="garden-' + id + '" data-kind="garden" data-sound="' + sound + '"' + (freq ? ' data-freq="' + freq + '"' : '');
    return instrumentHTML(attrs, '<div class="sway">' + art + '</div>', cls, style);
  }

  function buildGarden() {
    return '<div class="garden-world">' +
      gardenItem('flower1', 'flower', ART.flower('#FF8FAB'), 'garden-flower g1', 'left:5%;bottom:17%;width:min(30vmin,195px)', 1567.98) +
      gardenItem('flower2', 'flower', ART.flower('#B388FF'), 'garden-flower g2', 'right:6%;top:13%;width:min(25vmin,160px)', 1760.00) +
      gardenItem('star', 'star', ART.star(), 'garden-star', 'left:43%;top:8%;width:min(26vmin,175px)') +
      gardenItem('tree', 'tree', ART.bellTree(), 'garden-tree', 'left:36%;bottom:14%;width:min(36vmin,240px)') +
      gardenItem('mushroom', 'mushroom', ART.mushroom(), 'garden-mushroom', 'right:5%;bottom:13%;width:min(26vmin,175px)') +
      gardenItem('bubbles', 'bubble', ART.bubbles(), 'garden-bubbles', 'left:14%;top:12%;width:min(27vmin,180px)') +
      gardenItem('bird', 'bird', ART.bird(), 'garden-bird', 'left:57%;top:31%;width:min(32vmin,215px)') +
      gardenItem('chime', 'chime', ART.windChime(), 'garden-chime', 'left:1%;top:32%;width:min(23vmin,150px)') +
      '</div>';
  }

  function buildDance() {
    function deco(id, sound, art, cls, style, extra) {
      return instrumentHTML('data-trigger-id="dance-' + id + '" data-kind="dance-deco" data-sound="' + sound + '"' + (extra || ''), art, cls, style);
    }
    return '<div class="dance-world"><div class="dance-rug" aria-hidden="true"></div>' +
      deco('disco', 'chime', ART.disco(), 'dance-disco', 'left:4%;top:7%;width:min(24vmin,160px)') +
      deco('note1', 'twinkle', ART.note('#FF6B8A'), 'dance-note dn1', 'right:7%;top:10%;width:min(15vmin,95px)') +
      deco('note2', 'bell', ART.note('#3FB8CC'), 'dance-note dn2', 'right:16%;top:34%;width:min(12vmin,78px)') +
      deco('star1', 'sparkle', ART.star(), 'dance-star ds1', 'left:9%;top:42%;width:min(16vmin,105px)') +
      deco('note3', 'pop', ART.note('#FFD93D'), 'dance-note dn3', 'left:18%;bottom:calc(var(--dock-h) + 20px);width:min(13vmin,85px)') +
      deco('star2', 'twinkle', ART.star(), 'dance-star ds2', 'right:6%;bottom:calc(var(--dock-h) + 66px);width:min(14vmin,92px)') +
      '</div>';
  }

  function decorFor(id) {
    var h = '<span class="decor-cloud dc1"></span><span class="decor-cloud dc2"></span>' +
      '<span class="decor-star ds-a">★</span><span class="decor-star ds-b">★</span>' +
      '<span class="decor-note dn-a">♪</span><span class="decor-note dn-b">♫</span><span class="decor-note dn-c">♩</span>';
    if (id === 'garden') {
      h += '<svg class="decor-hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 210 Q260 110 560 200 T1200 190 V300 H0Z" fill="#9BE15D" opacity=".75"/><path d="M0 250 Q340 170 720 240 T1200 235 V300 H0Z" fill="#57C96B" opacity=".8"/></svg>';
    }
    if (id === 'dance') {
      for (var i = 0; i < 12; i++) {
        h += '<span class="beat-light" style="left:' + (4 + i * 8) + '%;top:' + (6 + (i % 3) * 5) + '%;animation-delay:' + (i * 0.13) + 's;background:' + PALETTE[i % PALETTE.length] + '"></span>';
      }
    }
    return h;
  }

  var BUILDERS = { piano: buildPiano, drums: buildDrums, xylophone: buildXylophone, garden: buildGarden, dance: buildDance };

  /* ---------------- triggering instruments ---------------- */

  function triggerEl(el, source) {
    if (!el) return false;
    ensureAudio();
    touch();
    var kind = el.getAttribute('data-kind');
    pressEl(el);
    if (kind === 'piano') {
      Audio.playPiano(parseFloat(el.getAttribute('data-freq')));
      burstAtElement(el, ['♪', '♫', '★'], 8);
      tempDance(850);
    } else if (kind === 'xylophone') {
      Audio.playXylophone(parseFloat(el.getAttribute('data-freq')));
      burstAtElement(el, ['♪', '♫', '✿', '●'], 9);
      tempDance(850);
    } else if (kind === 'drum') {
      var sound = el.getAttribute('data-sound');
      if (sound === 'bongos') { bongoSide = 1 - bongoSide; sound = bongoSide ? 'bongoL' : 'bongoR'; }
      Audio.playDrum(sound);
      if (sound === 'tambourine' || sound === 'cymbal') burstAtElement(el, ['★', '♪', '✦'], 10);
      else burstAtElement(el, ['●', '♪', '♥'], 8);
      tempDance(750);
    } else if (kind === 'garden') {
      var g = el.getAttribute('data-sound');
      if (g === 'flower') { Audio.playBell(parseFloat(el.getAttribute('data-freq')) || 1568); Audio.playSfx('twinkle'); }
      else if (g === 'star') { Audio.playChime(); }
      else if (g === 'tree' || g === 'chime') { Audio.playWindChime(); }
      else if (g === 'mushroom') { Audio.playSfx('boing'); }
      else if (g === 'bubble') { Audio.playBubble(); }
      else if (g === 'bird') { Audio.playBird(); }
      burstAtElement(el, ['♪', '★', '✿', '♥'], 10);
      tempDance(800);
    } else if (kind === 'dance-deco') {
      var d = el.getAttribute('data-sound');
      if (d === 'chime') Audio.playChime();
      else if (d === 'bell') Audio.playBell(2093);
      else Audio.playSfx(d || 'sparkle');
      burstAtElement(el, ['♪', '★', '♫'], 10);
      cycleDance();
    }
    return true;
  }

  function elementFromGeometry(x, y) {
    var els = playLayer.querySelectorAll('[data-trigger]');
    var best = null, bestArea = Infinity;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        var area = r.width * r.height;
        if (area < bestArea) { bestArea = area; best = els[i]; }
      }
    }
    return best;
  }

  function triggerTarget(e) {
    var el = null;
    if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
      /* 1) own geometry hit-test — reliable during glissando even when the
            browser's implicit pointer capture freezes elementFromPoint
            on the first touched key (seen on touch devices) */
      el = elementFromGeometry(e.clientX, e.clientY);
      /* 2) full stacking hit-test, skipping overlays without triggers */
      if (!el && document.elementsFromPoint) {
        try {
          var pts = document.elementsFromPoint(e.clientX, e.clientY);
          for (var i = 0; i < pts.length && !el; i++) {
            if (pts[i].closest) el = pts[i].closest('[data-trigger]');
          }
        } catch (err) {}
      }
      if (!el && document.elementFromPoint) {
        try {
          var fp = document.elementFromPoint(e.clientX, e.clientY);
          if (fp && fp.closest) el = fp.closest('[data-trigger]');
        } catch (err) {}
      }
    }
    /* 3) fallback: whatever actually received the event */
    if (!el && e.target && e.target.closest) el = e.target.closest('[data-trigger]');
    return el;
  }

  function spawnTrail(e) {
    var chars = currentWorld === 'garden' ? ['✿', '♪', '★'] : ['♪', '♫', '★'];
    spawnParticles(fxLayer, e.clientX, e.clientY, { chars: chars, count: 1, spread: 16, sizeMin: 13, sizeMax: 20, rise: 55 });
  }

  var lastTrailAt = 0;
  playLayer.addEventListener('pointerdown', function (e) {
    var el = triggerTarget(e);
    activePointers[e.pointerId] = { el: el, at: Date.now() };
    if (el) {
      e.preventDefault();
      triggerEl(el, 'tap');
    } else if (currentWorld === 'garden' || currentWorld === 'dance') {
      spawnTrail(e);
      lastTrailAt = Date.now();
    }
  });

  playLayer.addEventListener('pointermove', function (e) {
    var st = activePointers[e.pointerId];
    if (!st) return;
    var now = Date.now();
    var el = triggerTarget(e);
    if (el && el !== st.el) {
      st.el = el;
      triggerEl(el, 'swipe');
    } else if (el && el === st.el && el.getAttribute('data-sound') === 'big' && now - st.at > 140) {
      st.at = now;
      triggerEl(el, 'swipe');
    }
    if ((currentWorld === 'garden' || currentWorld === 'dance') && now - lastTrailAt > 55) {
      lastTrailAt = now;
      spawnTrail(e);
    }
  });

  function endPointer(e) { delete activePointers[e.pointerId]; }
  playLayer.addEventListener('pointerup', endPointer);
  playLayer.addEventListener('pointercancel', endPointer);

  playLayer.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      var el = e.target && e.target.closest ? e.target.closest('[data-trigger]') : null;
      if (el) { e.preventDefault(); triggerEl(el, 'tap'); }
    }
  });

  /* ---------------- navigation ---------------- */

  function openWorld(id) {
    if (!BUILDERS[id]) id = 'piano';
    ensureAudio();
    touch();
    mode = 'play';
    currentWorld = id;
    homeScreen.hidden = true;
    playScreen.hidden = false;
    stage.className = 'stage world-' + id;
    playScreen.className = 'screen play-screen world-' + id;
    decorLayer.innerHTML = decorFor(id);
    playLayer.innerHTML = BUILDERS[id]();
    activePointers = {};
    dockBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-world') === id); });
    var world = null;
    DATA.WORLDS.forEach(function (w) { if (w.id === id) world = w; });
    Audio.setScene(world ? world.scene : id);
    exprIndex = 0;
    setStageExpression('senang');
    clearDanceClasses();
    if (id === 'dance') { danceIndex = -1; cycleDance(); }
    Audio.playSfx('pop');
    var r = stage.getBoundingClientRect();
    setTimeout(function () {
      spawnParticles(fxLayer, r.width / 2, r.height * 0.35, { chars: ['♪', '★', '♥'], count: 14, spread: 150 });
    }, 60);
  }

  function showHome() {
    mode = 'home';
    playScreen.hidden = true;
    homeScreen.hidden = false;
    clearDanceClasses();
    setStageExpression('senang');
    if (started) Audio.setScene('home');
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-world]'), function (btn) {
    btn.addEventListener('click', function () { openWorld(btn.getAttribute('data-open-world')); });
  });
  dockBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-world');
      if (id === currentWorld && mode === 'play') {
        ensureAudio(); Audio.playSfx('sparkle');
        burstAtElement(btn, ['♪', '★'], 8);
      } else openWorld(id);
    });
  });
  var backHome = $('backHomeBtn');
  if (backHome) backHome.addEventListener('click', function () { ensureAudio(); Audio.playSfx('pop'); showHome(); });

  /* ---------------- Parent Corner (hold ⚙ for 2s) ---------------- */

  var parentBtn = $('parentBtn');
  var parentPanel = $('parentPanel');
  var holdTimer = null, openedByHold = false;

  function openParent() { syncParentUI(); parentPanel.hidden = false; }
  function closeParent() { parentPanel.hidden = true; }

  if (parentBtn) {
    parentBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      ensureAudio();
      parentBtn.classList.add('is-holding');
      holdTimer = setTimeout(function () {
        openedByHold = true;
        parentBtn.classList.remove('is-holding');
        openParent();
      }, 2000);
    });
    function cancelHold() {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      parentBtn.classList.remove('is-holding');
    }
    parentBtn.addEventListener('pointerup', cancelHold);
    parentBtn.addEventListener('pointercancel', cancelHold);
    parentBtn.addEventListener('pointerleave', cancelHold);
    parentBtn.addEventListener('click', function (e) {
      if (openedByHold) { openedByHold = false; return; }
      if (e.detail === 0) openParent();
    });
  }

  var masterVol = $('masterVol'), musicVol = $('musicVol'), instVol = $('instVol'), sfxVol = $('sfxVol');
  var musicToggle = $('musicToggle'), sfxToggle = $('sfxToggle');

  function setSwitch(el, on) { if (el) el.setAttribute('aria-checked', on ? 'true' : 'false'); }
  function syncParentUI() {
    var s = Audio.settings;
    if (masterVol) masterVol.value = String(Math.round(s.volume * 100));
    if (musicVol) musicVol.value = String(Math.round(s.musicVolume * 100));
    if (instVol) instVol.value = String(Math.round(s.instVolume * 100));
    if (sfxVol) sfxVol.value = String(Math.round(s.sfxVolume * 100));
    setSwitch(musicToggle, s.music);
    setSwitch(sfxToggle, s.sfx);
  }
  function bindSlider(el, channel) {
    if (!el) return;
    el.addEventListener('input', function () {
      ensureAudio();
      Audio.setVolume(channel, parseInt(el.value, 10) / 100);
    });
  }
  bindSlider(masterVol, 'master');
  bindSlider(musicVol, 'music');
  bindSlider(instVol, 'instrument');
  bindSlider(sfxVol, 'sfx');
  if (musicToggle) musicToggle.addEventListener('click', function () {
    var on = musicToggle.getAttribute('aria-checked') !== 'true';
    ensureAudio(); Audio.setMusicEnabled(on); setSwitch(musicToggle, on);
  });
  if (sfxToggle) sfxToggle.addEventListener('click', function () {
    var on = sfxToggle.getAttribute('aria-checked') !== 'true';
    ensureAudio(); Audio.setSfxEnabled(on); setSwitch(sfxToggle, on);
    if (on) Audio.playSfx('sparkle');
  });
  var parentClose = $('parentClose');
  if (parentClose) parentClose.addEventListener('click', closeParent);
  if (parentPanel) parentPanel.addEventListener('pointerdown', function (e) { if (e.target === parentPanel) closeParent(); });
  var menuBtn = $('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () { closeParent(); showHome(); });

  /* ---------------- idle life ---------------- */

  setInterval(function () {
    if (document.hidden || !phoebiBody) return;
    phoebiBody.classList.add('is-blink');
    setTimeout(function () { phoebiBody.classList.remove('is-blink'); }, 180);
  }, 3200);

  setInterval(function () {
    if (document.hidden || !started || mode !== 'play' || currentWorld === 'dance') return;
    if (Date.now() - lastInteraction > 9000) restartAnim(phoebiBody, 'is-jump');
  }, 5000);

  /* ---------------- boot ---------------- */

  dockBtns.forEach(function (btn) {
    var slot = btn.querySelector('.dock-icon-slot');
    var icon = DATA.ICONS[btn.getAttribute('data-world')];
    if (slot && icon) slot.innerHTML = icon;
  });

  document.addEventListener('pointerdown', function () { if (started) ensureAudio(); touch(); }, { passive: true });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  var firstGesture = function () {
    ensureAudio();
    preloadExpressions();
    document.removeEventListener('pointerdown', firstGesture);
  };
  document.addEventListener('pointerdown', firstGesture, { passive: true });

  syncParentUI();
  showHome();
})();
