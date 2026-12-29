/* ============================================================
   Gugu Gaga – game logic
   State machine: screen (home/lesson) × mode (az/vowel),
   active letter/vowel index. Gestures: TAP + SWIPE only.
     TAP   -> hear the letter / the word / the mascot; bounce + sparkles
     SWIPE -> next (left) / previous (right) letter, with the
              teacher saying the new letter automatically.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.GG_DATA;
  var Audio = window.GuguAudio;
  var LETTERS = DATA.LETTERS, VOWELS = DATA.VOWELS, ART = DATA.ART;

  var $ = function (id) { return document.getElementById(id); };
  var homeScreen = $('homeScreen'), lessonScreen = $('lessonScreen');
  var stage = $('stage'), stageBg = $('stageBg'), decorLayer = $('decorLayer');
  var letterCard = $('letterCard'), letterUpper = $('letterUpper'), letterLower = $('letterLower');
  var objectBox = $('objectBox'), objectReact = $('objectReact'), wordPill = $('wordPill');
  var vowelBar = $('vowelBar');
  var azMenuBtn = $('azMenuBtn'), azMenu = $('azMenu'), azGrid = $('azGrid');
  var azBoard = $('azBoard'), azBoardGrid = $('azBoardGrid'), azBoardBtn = $('azBoardBtn');
  var homeMascot = $('homeMascot'), sceneMascot = $('sceneMascot');

  var state = { mode: 'az', letterIdx: 0, vowelIdx: 0, started: false };
  var speakTimer = null;

  /* ---------- auto-continue through the alphabet ---------- */
  /* After a letter phrase finishes speaking, wait a gentle pause,
     then move to the next letter (A -> B -> ... -> Z -> A) and let
     the teacher say it. Any manual tap/swipe/button takes over:
     it cancels the pending step, and the new phrase's ending is
     what schedules the following one. Vowel mode never auto-steps. */
  var AUTO_PAUSE_MS = 2500;
  var autoTimer = null;
  function clearAutoAdvance() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  }
  function parentIsOpen() {
    return typeof parentPanel !== 'undefined' && parentPanel && !parentPanel.hidden;
  }
  function overlaysOpen() {
    return (azMenu && !azMenu.hidden) || (azBoard && !azBoard.hidden) || parentIsOpen();
  }
  function scheduleAutoAdvance(fn) {
    clearAutoAdvance();
    autoTimer = setTimeout(function () { autoTimer = null; fn(); }, AUTO_PAUSE_MS);
  }
  function lessonAutoAdvance() {
    if (state.mode !== 'az' || lessonScreen.hidden || overlaysOpen()) return;
    scheduleAutoAdvance(function () {
      if (state.mode !== 'az' || lessonScreen.hidden || overlaysOpen()) return;
      navigate(1);
    });
  }

  /* ---------- mini decor art ---------- */

  function miniFace(cx, cy) {
    return '<circle cx="' + (cx - 6) + '" cy="' + cy + '" r="2.6" fill="#6b3d1f"/>' +
      '<circle cx="' + (cx + 6) + '" cy="' + cy + '" r="2.6" fill="#6b3d1f"/>' +
      '<path d="M' + (cx - 4) + ' ' + (cy + 5) + ' q4 4 8 0" fill="none" stroke="#6b3d1f" stroke-width="2.4" stroke-linecap="round"/>';
  }
  function miniCloud() {
    return '<svg viewBox="0 0 100 76"><path d="M28 66 C14 66 9 50 21 44 C23 31 38 25 48 32 C56 21 75 25 79 40 C91 44 91 60 81 64 C77 70 66 71 57 69 L35 69 C31 69 28 66 28 66Z" fill="#fff" stroke="#AEE3FF" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M39 48 q4 -5 8 0 M53 48 q4 -5 8 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M44 56 q6 5 12 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function miniStar(fill) {
    return '<svg viewBox="0 0 100 100"><polygon points="50,7 61,38 94,38 67,58 77,91 50,71 23,91 33,58 6,38 39,38" fill="' + (fill || '#FFD93D') + '" stroke="#F4A900" stroke-width="4" stroke-linejoin="round"/>' + miniFace(50, 50) + '</svg>';
  }
  function miniFlower(petal, dark) {
    var c = [[50, 15], [70, 26], [70, 48], [50, 59], [30, 48], [30, 26]], out = '<svg viewBox="0 0 100 104">';
    for (var i = 0; i < c.length; i++) out += '<circle cx="' + c[i][0] + '" cy="' + c[i][1] + '" r="14" fill="' + petal + '" stroke="' + dark + '" stroke-width="2.5"/>';
    out += '<path d="M50 66 C48 80 52 90 50 100" fill="none" stroke="#3da35d" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="37" r="13" fill="#FFD93D" stroke="#F4A900" stroke-width="3"/>' + miniFace(50, 34) + '</svg>';
    return out;
  }
  function miniBalloon(color, dark) {
    return '<svg viewBox="0 0 100 112"><path d="M50 5 C72 5 87 23 87 44 C87 65 65 79 50 79 C35 79 13 65 13 44 C13 23 28 5 50 5Z" fill="' + color + '" stroke="' + dark + '" stroke-width="3.5"/>' +
      '<ellipse cx="35" cy="31" rx="8" ry="13" fill="#fff" opacity=".5" transform="rotate(-18 35 31)"/>' + miniFace(50, 44) +
      '<polygon points="43,79 57,79 50,90" fill="' + dark + '"/><path d="M50 90 q-7 7 0 13 q7 6 0 9" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  function miniSun() {
    var rays = '', pts = [[84,50,96,50],[79,67,90,74],[67,79,74,90],[50,84,50,96],[33,79,26,90],[21,67,10,74],[16,50,4,50],[21,33,10,26],[33,21,26,10],[50,16,50,4],[67,21,74,10],[79,33,90,26]];
    for (var i = 0; i < pts.length; i++) rays += '<line x1="' + pts[i][0] + '" y1="' + pts[i][1] + '" x2="' + pts[i][2] + '" y2="' + pts[i][3] + '" stroke="#FFB703" stroke-width="7" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 100 100"><g style="transform-origin:50px 50px;animation:spinSlow360 30s linear infinite">' + rays + '</g>' +
      '<circle cx="50" cy="50" r="31" fill="#FFD93D" stroke="#F4A900" stroke-width="3.5"/>' +
      '<path d="M39 48 q4 -5 8 0 M53 48 q4 -5 8 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M43 58 q7 6 14 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="35" cy="56" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/><ellipse cx="65" cy="56" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/></svg>';
  }
  function miniRainbow() {
    var cols = ['#FF6B6B', '#FF9F43', '#FFD93D', '#7ED491', '#6ECBFF', '#B388FF'], out = '<svg viewBox="0 0 100 84">';
    for (var i = 0; i < cols.length; i++) {
      var r = 42 - i * 6.2;
      out += '<path d="M' + (50 - r) + ' 78 A' + r + ' ' + r + ' 0 0 1 ' + (50 + r) + ' 78" fill="none" stroke="' + cols[i] + '" stroke-width="6" stroke-linecap="round"/>';
    }
    return out + '<ellipse cx="9" cy="78" rx="10" ry="6" fill="#fff" stroke="#AEE3FF" stroke-width="2"/><ellipse cx="91" cy="78" rx="10" ry="6" fill="#fff" stroke="#AEE3FF" stroke-width="2"/></svg>';
  }
  function miniSeaweed() {
    return '<svg viewBox="0 0 100 118"><path d="M30 116 C20 88 42 72 31 46 C24 30 34 18 38 6" fill="none" stroke="#2FA36B" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M56 116 C48 92 66 76 57 52 C51 36 60 24 64 12" fill="none" stroke="#57B96B" stroke-width="9" stroke-linecap="round"/></svg>';
  }
  function miniGrass() {
    return '<svg viewBox="0 0 100 90"><path d="M30 88 C28 64 20 50 10 40 M50 88 C50 58 46 44 38 30 M70 88 C74 62 84 48 92 40" fill="none" stroke="#3da35d" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="38" cy="29" r="5" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2"/></svg>';
  }
  function miniLollipop() {
    return '<svg viewBox="0 0 80 104"><path d="M40 52 v48" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="40" cy="34" r="26" fill="#FF8FAB" stroke="#E55A7E" stroke-width="3.5"/>' +
      '<path d="M40 34 m-14 0 a14 14 0 0 1 28 0 a9 9 0 0 1 -18 0 a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-width="4"/>' + miniFace(40, 32) + '</svg>';
  }

  function miniRocket() {
    return '<svg viewBox="0 0 64 64"><path d="M32 3c9 8 13 20 12 34l-6 10H26l-6-10C19 23 23 11 32 3Z" fill="#fff" stroke="#1D4ED8" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="24" r="7" fill="#7DD3FC" stroke="#1D4ED8" stroke-width="3"/><path d="M20 36l-7 12 10-3M44 36l7 12-10-3" fill="#F97316"/><path d="M28 50h8l-2 8a4 4 0 0 1 -4 0Z" fill="#FACC15"/></svg>';
  }

  function decorObj(sound, style, anim, svg, delay) {
    return '<div class="decor-obj" data-tap="decor" data-sound="' + sound + '" style="' + style + '">' +
      '<div class="' + anim + '" ' + (delay ? 'style="animation-delay:' + delay + 's"' : '') + '><div class="react">' + svg + '</div></div></div>';
  }

  /* ---------- particles ---------- */

  function ensureHomeFx() {
    var fx = $('homeFx');
    if (!fx) {
      fx = document.createElement('div');
      fx.id = 'homeFx'; fx.className = 'fx-layer';
      homeScreen.appendChild(fx);
    }
    return fx;
  }
  var PALETTE = {
    '★': ['#FFB703', '#FFD93D', '#FF8FAB', '#6ECBFF'],
    '♥': ['#FF6B9D', '#FF8FAB', '#FF6B6B'],
    '♪': ['#6ECBFF', '#B388FF', '#7ED491'],
    '●': ['#7FD4FF', '#A5E3FF', '#ffffff'],
    '✿': ['#7ED491', '#FF8FAB', '#FFD93D']
  };
  function spawnParticles(cx, cy, opts, layerEl) {
    opts = opts || {};
    var layer = layerEl || $('fxLayer');
    if (!layer || layer.childElementCount > 80) return;
    var rect = (layer === $('fxLayer') ? stage : homeScreen).getBoundingClientRect();
    var count = opts.count || 10, chars = opts.chars || ['★'], spread = opts.spread || 80, rise = opts.rise || 50;
    for (var i = 0; i < count; i++) {
      var ch = chars[(Math.random() * chars.length) | 0];
      var pal = PALETTE[ch] || ['#FFD93D'];
      var el = document.createElement('span');
      el.className = 'particle'; el.textContent = ch;
      el.style.color = pal[(Math.random() * pal.length) | 0];
      el.style.fontSize = (17 + Math.random() * 13) + 'px';
      el.style.left = (cx - rect.left) + 'px';
      el.style.top = (cy - rect.top) + 'px';
      layer.appendChild(el);
      var dx = (Math.random() - 0.5) * 2 * spread;
      var dy = (Math.random() - 0.75) * spread - rise * Math.random();
      var rot = (Math.random() - 0.5) * 200;
      var anim = el.animate([
        { transform: 'translate(-50%,-50%) scale(.35) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(1.25) rotate(' + rot.toFixed(0) + 'deg)', opacity: 0 }
      ], { duration: 750 + Math.random() * 450, easing: 'cubic-bezier(.17,.67,.35,1)' });
      (function (n, a) { a.onfinish = function () { n.remove(); }; })(el, anim);
    }
  }
  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }
  function restartAnim(el, cls, ms) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms || 800);
  }

  /* ---------- mascot ---------- */

  /* Gugu Gaga's supplied expressions (penguin-costume artwork).
     Tap cycles her faces; letter/object reactions borrow them briefly. */
  var MASCOT_DIR = 'assets/mascot/';
  var MASCOT_EXPR = ['senang', 'terkejut', 'jatuh_cinta', 'malu', 'usil', 'senang', 'terharu', 'ngantuk', 'bingung'];
  var exprIdx = 0, baseExpr = 'senang', exprTimer = null, lastMascotTap = 0;
  var loadedMascot = { senang: true };
  var jumpToggle = false;

  function setMascotExpression(name) {
    var imgs = [homeMascot.querySelector('img'), sceneMascot.querySelector('img')];
    function apply() {
      imgs.forEach(function (im) { if (im) im.src = MASCOT_DIR + name + '.png'; });
    }
    if (loadedMascot[name]) { apply(); return; }
    var probe = new Image();
    probe.onload = function () { loadedMascot[name] = true; apply(); };
    probe.onerror = function () { /* keep current face — never a broken image */ };
    probe.src = MASCOT_DIR + name + '.png';
  }

  function tempExpression(name, ms) {
    setMascotExpression(name);
    if (exprTimer) clearTimeout(exprTimer);
    exprTimer = setTimeout(function () { setMascotExpression(baseExpr); }, ms || 1100);
  }

  function preloadMascot() {
    ['terkejut', 'jatuh_cinta', 'malu', 'usil', 'terharu', 'ngantuk', 'bingung'].forEach(function (n) {
      var im = new Image();
      im.onload = function () { loadedMascot[n] = true; };
      im.src = MASCOT_DIR + n + '.png';
    });
  }

  function mascotReact(kind, fromEl) {
    var wrap = fromEl === sceneMascot ? sceneMascot : homeMascot;
    var inner = wrap.querySelector('.mascot-bob');
    if (!inner) return;
    jumpToggle = !jumpToggle;
    restartAnim(inner, jumpToggle ? 'is-jump' : 'is-spin', 750);
    if (kind === 'letter') tempExpression('jatuh_cinta', 1200);
    else if (kind === 'object') tempExpression('usil', 900);
    var c = centerOf(wrap);
    var layer = fromEl === sceneMascot ? $('fxLayer') : ensureHomeFx();
    spawnParticles(c.x, c.y - c.h * 0.15, { count: kind === 'letter' ? 8 : 10, chars: ['♥', '★'], spread: 80 }, layer);
  }

  function mascotTap(el) {
    Audio.ensure();
    lastMascotTap = Date.now();
    exprIdx = (exprIdx + 1) % MASCOT_EXPR.length;
    baseExpr = MASCOT_EXPR[exprIdx];
    if (exprTimer) { clearTimeout(exprTimer); exprTimer = null; }
    setMascotExpression(baseExpr);
    var inner = el.querySelector('.mascot-bob');
    if (inner) {
      jumpToggle = !jumpToggle;
      restartAnim(inner, jumpToggle ? 'is-jump' : 'is-spin', 750);
    }
    Audio.playMascotVoice();
    var c = centerOf(el);
    var layer = el === sceneMascot ? $('fxLayer') : ensureHomeFx();
    spawnParticles(c.x, c.y - c.h * 0.1, { count: 12, chars: ['♥', '★'], spread: 90 }, layer);
    if (navigator.vibrate) navigator.vibrate(14);
  }

  function bindMascot(el) {
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      mascotTap(el);
    });
  }
  bindMascot(homeMascot);
  bindMascot(sceneMascot);

  /* idle life: gentle blink, and an occasional inviting hop (no sound) */
  setInterval(function () {
    if (document.hidden) return;
    document.querySelectorAll('.mascot-bob').forEach(function (b) { restartAnim(b, 'is-blink', 200); });
  }, 4300);
  setInterval(function () {
    if (document.hidden || !state.started) return;
    if (Date.now() - lastMascotTap > 8500) {
      var inner = sceneMascot.querySelector('.mascot-bob');
      if (inner) restartAnim(inner, Math.random() < 0.5 ? 'is-wave' : 'is-jump', 800);
      tempExpression(Math.random() < 0.5 ? 'terkejut' : 'usil', 1300);
    }
  }, 7000);
  setTimeout(preloadMascot, 1000);

  /* ---------- entries & speech ---------- */

  function vowelAnim(theme) {
    return theme === 'ocean' ? 'swim' : theme === 'garden' ? 'sway' : 'float';
  }
  function currentEntry() {
    var e, clip;
    if (state.mode === 'az') { e = LETTERS[state.letterIdx]; clip = 'assets/voice/' + e.l.toLowerCase() + '.mp3'; }
    else {
      e = VOWELS[state.vowelIdx];
      clip = e.l === 'E' ? 'assets/voice/vowel-e.mp3' : 'assets/voice/' + e.l.toLowerCase() + '.mp3';
    }
    return {
      letter: e.l, say: e.say, word: e.word, svg: e.svg, color: e.color,
      bg: e.bg, theme: e.theme || null, clip: clip,
      anim: e.anim || vowelAnim(e.theme)
    };
  }

  function speakEntry(kind, delay) {
    if (speakTimer) clearTimeout(speakTimer);
    var entry = currentEntry();
    speakTimer = setTimeout(function () {
      Audio.speak(entry, kind, function () {
        if (kind === 'phrase') lessonAutoAdvance();
      });
    }, delay || 0);
  }

  /* ---------- decor builders ---------- */

  function buildHomeDecor() {
    var h = '<div class="home-ground"></div>';
    h += decorObj('celebration', 'left:3%;top:6%;width:clamp(88px,20vmin,150px);z-index:3', 'anim-float', miniSun());
    h += decorObj('chime', 'left:56%;top:4%;width:clamp(120px,28vmin,210px);z-index:2', 'anim-drift', miniCloud());
    h += decorObj('fluffyChime', 'left:22%;top:13%;width:clamp(92px,20vmin,150px);z-index:2', 'anim-drift-slow', miniCloud(), '-6');
    h += decorObj('sparkle', 'left:80%;top:16%;width:clamp(52px,10vmin,78px);z-index:3', 'anim-twinkle', miniStar());
    h += decorObj('sparkle', 'left:38%;top:7%;width:clamp(42px,8vmin,62px);z-index:3', 'anim-twinkle', miniStar('#FFB3C7'), '-1.2');
    h += decorObj('chime', 'right:4%;top:30%;width:clamp(150px,34vmin,250px);z-index:1', 'anim-drift-slow', miniRainbow());
    h += decorObj('bounce', 'left:7%;top:42%;width:clamp(64px,13vmin,102px);z-index:3', 'anim-float', miniBalloon('#FF8FAB', '#E55A7E'));
    h += decorObj('bounce', 'right:10%;top:48%;width:clamp(56px,11vmin,88px);z-index:3', 'anim-float2', miniBalloon('#6ECBFF', '#3a9ad6'), '-1.5');
    h += decorObj('whoosh', 'left:74%;top:5%;width:clamp(52px,11vmin,84px);z-index:3', 'anim-float', miniRocket(), '-0.5');
    var flowers = [['#38BDF8', '#0284C7', 6], ['#B388FF', '#8e5bd6', 20], ['#FF9F43', '#E56F2E', 46], ['#FF8FAB', '#E55A7E', 66], ['#FFD93D', '#E8A020', 84]];
    flowers.forEach(function (f, i) {
      h += decorObj('chime', 'left:' + f[2] + '%;bottom:3%;width:clamp(56px,11vmin,86px);z-index:4', 'anim-sway', miniFlower(f[0], f[1]), String(-i * 0.7));
    });
    $('homeDecor').innerHTML = h;
  }

  function lessonDecor(entry) {
    var h = '';
    /* common gentle decor in the corners (all tappable) */
    h += decorObj('whoosh', 'left:2%;top:11%;width:clamp(96px,21vmin,160px);z-index:2', 'anim-drift', miniCloud());
    h += decorObj('sparkle', 'right:17%;top:9%;width:clamp(44px,9vmin,66px);z-index:3', 'anim-twinkle', miniStar(entry.color === '#FFD93D' ? '#FFB3C7' : '#FFD93D'));
    h += decorObj('chime', 'left:5%;bottom:15%;width:clamp(56px,11vmin,84px);z-index:3', 'anim-sway', miniFlower('#FF9F43', '#E56F2E'));
    h += decorObj('bounce', 'right:5%;top:30%;width:clamp(54px,10vmin,80px);z-index:2', 'anim-float', miniBalloon('#FFD93D', '#E8A020'));

    if (state.mode === 'az') {
      h += '<div style="position:absolute;left:-4%;right:-4%;bottom:-2px;height:15vh;background:linear-gradient(180deg,' + entry.bg[0] + ',' + entry.color + ');opacity:.35;border-radius:50% 50% 0 0/70% 70% 0 0;pointer-events:none"></div>';
      h += decorObj('sparkle', 'left:16%;top:34%;width:clamp(40px,8vmin,60px);z-index:2', 'anim-twinkle', miniStar('#FFB3C7'), '-0.8');
      h += decorObj('chime', 'right:8%;bottom:13%;width:clamp(52px,10vmin,78px);z-index:3', 'anim-sway', miniFlower('#B388FF', '#8e5bd6'), '-1.1');
    } else if (entry.theme === 'apple') {
      for (var i = 0; i < 5; i++) {
        h += '<div class="fall-apple" style="left:' + (8 + i * 19) + '%;animation-duration:' + (5.5 + (i % 3)) + 's;animation-delay:' + (-i * 1.7) + 's">' + ART.apel() + '</div>';
      }
      h += decorObj('chime', 'right:7%;bottom:14%;width:clamp(54px,10vmin,80px);z-index:3', 'anim-sway', miniFlower('#FF9F43', '#E56F2E'), '-0.5');
    } else if (entry.theme === 'ocean') {
      var wavePath = '';
      for (var x = 0; x < 2880; x += 240) wavePath += ' Q' + (x + 60) + ' 6 ' + (x + 120) + ' 32 T' + (x + 240) + ' 32';
      h += '<div style="position:absolute;top:-4px;left:0;right:0;height:44px;overflow:hidden;pointer-events:none">' +
        '<svg viewBox="0 0 2880 44" preserveAspectRatio="none" style="width:200%;height:100%;animation:waveSlide 10s linear infinite"><path d="M0 34' + wavePath + ' L2880 44 L0 44Z" fill="rgba(255,255,255,0.55)"/></svg></div>';
      h += decorObj('bubble', 'left:4%;bottom:6%;width:clamp(58px,12vmin,92px);z-index:3', 'anim-sway', miniSeaweed());
      h += decorObj('bubble', 'right:5%;bottom:8%;width:clamp(48px,10vmin,76px);z-index:3', 'anim-sway', miniSeaweed(), '-1.3');
      h += '<div id="bubbleField" style="position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1"></div>';
    } else if (entry.theme === 'garden') {
      h += '<div style="position:absolute;left:-4%;right:-4%;bottom:-2px;height:18vh;background:linear-gradient(180deg,#A9DF8E,#7ED491);border-radius:50% 50% 0 0/60% 60% 0 0;pointer-events:none"></div>';
      h += decorObj('chime', 'right:7%;bottom:12%;width:clamp(56px,11vmin,86px);z-index:3', 'anim-sway', miniFlower('#FF9F43', '#E56F2E'), '-0.7');
      h += decorObj('whoosh', 'left:12%;bottom:5%;width:clamp(68px,13vmin,102px);z-index:3', 'anim-sway-soft', miniGrass());
    } else if (entry.theme === 'icecream') {
      var cols = ['#FF6B8A', '#FFD93D', '#6ECBFF', '#7ED491', '#B388FF', '#FF9F43'];
      for (var s = 0; s < 22; s++) {
        h += '<span class="sprinkle" style="left:' + (4 + Math.random() * 92) + '%;top:' + (6 + Math.random() * 86) + '%;background:' + cols[s % cols.length] + ';transform:rotate(' + (s * 47 % 180) + 'deg)"></span>';
      }
      h += decorObj('chime', 'left:5%;bottom:13%;width:clamp(52px,10vmin,78px);z-index:3', 'anim-sway', miniLollipop());
      h += decorObj('sparkle', 'right:6%;bottom:16%;width:clamp(52px,10vmin,78px);z-index:3', 'anim-float', miniStar('#FFB3C7'));
    } else if (entry.theme === 'torch') {
      for (var r2 = 0; r2 < 3; r2++)
        h += '<div class="glow-ray" style="left:' + (16 + r2 * 30) + '%;animation-delay:' + (r2 * 0.9) + 's"></div>';
      h += decorObj('sparkle', 'left:14%;top:30%;width:clamp(42px,8vmin,62px);z-index:3', 'anim-twinkle', miniStar());
      h += decorObj('bell', 'right:9%;top:36%;width:clamp(44px,9vmin,66px);z-index:3', 'anim-twinkle', miniStar('#FFB3C7'), '-1.4');
    }
    return h;
  }

  function spawnLessonBubbles() {
    var field = $('bubbleField');
    if (!field) return;
    for (var i = 0; i < 12; i++) {
      var b = document.createElement('span');
      b.className = 'rise-bubble';
      var size = 9 + Math.random() * 18;
      b.style.width = size + 'px'; b.style.height = size + 'px';
      b.style.left = (3 + Math.random() * 92) + '%';
      b.style.bottom = '-30px';
      b.style.setProperty('--drift', ((Math.random() - 0.5) * 40) + 'px');
      b.style.animationDuration = (8 + Math.random() * 7) + 's';
      b.style.animationDelay = (-Math.random() * 14) + 's';
      field.appendChild(b);
    }
  }

  /* ---------- lesson rendering ---------- */

  function renderLesson() {
    var entry = currentEntry();
    stageBg.style.background = 'linear-gradient(180deg,' + entry.bg[0] + ' 0%,' + entry.bg[1] + ' 72%,#ffffff 130%)';
    lessonScreen.style.setProperty('--lc', entry.color);
    letterUpper.textContent = entry.letter;
    letterLower.textContent = entry.letter.toLowerCase();
    wordPill.textContent = entry.letter + ' untuk ' + entry.word;
    objectReact.innerHTML = ART[entry.svg]();
    objectReact.className = 'object-react anim-' + entry.anim;
    decorLayer.innerHTML = lessonDecor(entry);
    if (entry.theme === 'ocean') spawnLessonBubbles();

    document.querySelectorAll('.vowel-btn').forEach(function (b, i) {
      b.classList.toggle('is-active', state.mode === 'vowel' && i === state.vowelIdx);
    });
    if (azMenuBtn) azMenuBtn.hidden = state.mode !== 'az';
    if (state.mode === 'az') highlightAzMenu(); else closeAzMenu();

    letterCard.classList.remove('is-pop-in'); void letterCard.offsetWidth; letterCard.classList.add('is-pop-in');
    objectBox.classList.remove('is-pop-in'); void objectBox.offsetWidth; objectBox.classList.add('is-pop-in');
  }

  function navigate(delta) {
    Audio.ensure();
    clearAutoAdvance();
    if (state.mode === 'az') {
      state.letterIdx = (state.letterIdx + delta + 26) % 26;
      Audio.setScene('az');
    } else {
      state.vowelIdx = (state.vowelIdx + delta + 5) % 5;
      Audio.setScene(currentEntry().theme);
    }
    Audio.playSfx('whoosh');
    renderLesson();
    speakEntry('phrase', 280);
  }

  /* ---------- A-Z quick-jump menu ---------- */

  function buildAzMenu() {
    if (!azGrid || azGrid.childElementCount === 26) return;
    LETTERS.forEach(function (e, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'az-tile';
      b.setAttribute('data-letter-idx', String(i));
      b.setAttribute('aria-label', 'Huruf ' + e.l + ' untuk ' + e.word);
      b.style.setProperty('--c', e.color);
      b.innerHTML = '<span class="az-upper">' + e.l + '</span><span class="az-lower">' + e.l.toLowerCase() + '</span>';
      b.addEventListener('click', function () { jumpToLetter(i); });
      azGrid.appendChild(b);
    });
  }

  function highlightAzMenu() {
    if (!azGrid) return;
    Array.prototype.forEach.call(azGrid.children, function (b, i) {
      b.classList.toggle('is-active', i === state.letterIdx);
    });
  }

  function openAzMenu() {
    if (state.mode !== 'az') return;
    Audio.ensure();
    clearAutoAdvance();
    buildAzMenu();
    highlightAzMenu();
    azMenu.hidden = false;
    Audio.playSfx('pop');
  }

  function closeAzMenu() { if (azMenu) azMenu.hidden = true; }

  function jumpToLetter(i) {
    Audio.ensure();
    clearAutoAdvance();
    state.letterIdx = i;
    Audio.setScene('az');
    closeAzMenu();
    Audio.playSfx('whoosh');
    renderLesson();
    speakEntry('phrase', 220);
    var c = centerOf(letterCard);
    spawnParticles(c.x, c.y, { count: 12, chars: ['★', '♥'], spread: 120 }, $('fxLayer'));
    mascotReact('letter', sceneMascot);
    if (navigator.vibrate) navigator.vibrate(12);
  }

  /* ---------- alphabet board: letters only, full-phrase recordings ---------- */

  function buildAzBoard() {
    if (!azBoardGrid || azBoardGrid.childElementCount === 26) return;
    LETTERS.forEach(function (e, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'az-tile';
      b.setAttribute('data-board-idx', String(i));
      b.setAttribute('aria-label', 'Huruf ' + e.l + ' untuk ' + e.word);
      b.style.setProperty('--c', e.color);
      b.innerHTML = '<span class="az-upper">' + e.l + '</span><span class="az-lower">' + e.l.toLowerCase() + '</span>';
      b.addEventListener('click', function () { boardTap(i); });
      azBoardGrid.appendChild(b);
    });
  }

  function boardTap(i) {
    Audio.ensure();
    clearAutoAdvance();
    var btn = azBoardGrid ? azBoardGrid.children[i] : null;
    if (azBoardGrid) {
      Array.prototype.forEach.call(azBoardGrid.children, function (b, j) {
        b.classList.toggle('is-active', j === i);
      });
    }
    if (btn) restartAnim(btn, 'is-pop', 500);
    Audio.playSfx('pop');
    var e = LETTERS[i];
    Audio.speak({ letter: e.l, say: e.say, word: e.word, clip: 'assets/voice/' + e.l.toLowerCase() + '.mp3' }, 'phrase', function () {
      if (!azBoard || azBoard.hidden || parentIsOpen()) return;
      scheduleAutoAdvance(function () {
        if (!azBoard || azBoard.hidden || parentIsOpen()) return;
        boardTap((i + 1) % 26);
      });
    });
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function openAzBoard() {
    Audio.ensure();
    clearAutoAdvance();
    buildAzBoard();
    closeAzMenu();
    azBoard.hidden = false;
    Audio.playSfx('pop');
  }

  function closeAzBoard() { clearAutoAdvance(); if (azBoard) azBoard.hidden = true; }

  function goHome() {
    clearAutoAdvance();
    closeAzMenu();
    Audio.stopSpeech();
    lessonScreen.hidden = true;
    homeScreen.hidden = false;
    Audio.setScene('home');
  }

  function enterMode(mode) {
    Audio.ensure();
    clearAutoAdvance();
    Audio.resumeAll();
    state.mode = mode;
    state.started = true;
    homeScreen.hidden = true;
    lessonScreen.hidden = false;
    vowelBar.hidden = mode !== 'vowel';
    if (azMenuBtn) azMenuBtn.hidden = mode !== 'az';
    if (mode !== 'az') closeAzMenu();
    if (mode === 'az') Audio.setScene('az');
    else Audio.setScene(currentEntry().theme);
    renderLesson();
    Audio.playSfx('celebration');
    speakEntry('phrase', 450);
  }

  /* ---------- tap reactions ---------- */

  function tapLetter() {
    Audio.ensure();
    clearAutoAdvance();
    restartAnim(letterCard, 'rw-bounce');
    restartAnim(objectReact, 'rw-jump');
    Audio.playSfx('letterPop');
    speakEntry('phrase', 0);
    var c1 = centerOf(letterCard), c2 = centerOf(objectBox);
    spawnParticles(c1.x, c1.y, { count: 10, chars: ['★'], spread: 110 }, $('fxLayer'));
    spawnParticles(c2.x, c2.y, { count: 10, chars: ['♥', '★'], spread: 90 }, $('fxLayer'));
    mascotReact('letter', sceneMascot);
    if (navigator.vibrate) navigator.vibrate(12);
  }

  function tapObject() {
    Audio.ensure();
    clearAutoAdvance();
    restartAnim(objectReact, Math.random() < 0.5 ? 'rw-jump' : 'rw-squash');
    Audio.playSfx('pop');
    Audio.speak(currentEntry(), 'word');
    var c = centerOf(objectBox);
    spawnParticles(c.x, c.y, { count: 10, chars: ['♥', '♪'], spread: 85 }, $('fxLayer'));
    mascotReact('object', sceneMascot);
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function tapDecor(el) {
    Audio.ensure();
    var react = el.querySelector('.react');
    if (react) restartAnim(react, Math.random() < 0.5 ? 'rw-bounce' : 'rw-spin', 750);
    var sound = el.getAttribute('data-sound') || 'sparkle';
    if (sound === 'fluffyChime') sound = 'chime';
    Audio.playSfx(sound);
    var c = centerOf(el);
    var layer = el.closest('#homeScreen') ? ensureHomeFx() : $('fxLayer');
    spawnParticles(c.x, c.y, { count: 8, chars: ['★', '✿'], spread: 64 }, layer);
    if (el.closest && el.closest('#lessonScreen')) mascotReact('object', sceneMascot);
  }

  /* stage gestures: tap = quick small touch · swipe L/R = prev/next */
  var pointers = new Map();
  stage.addEventListener('pointerdown', function (e) {
    if (pointers.has(e.pointerId)) return;
    Audio.ensure();
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, {
      x: e.clientX, y: e.clientY, t: Date.now(),
      target: e.target && e.target.closest ? e.target.closest('[data-tap]') : null
    });
  });
  stage.addEventListener('pointermove', function (e) {
    var st = pointers.get(e.pointerId);
    if (!st) return;
    st.dx = e.clientX - st.x; st.dy = e.clientY - st.y;
  });
  function finishPointer(e, cancelled) {
    var st = pointers.get(e.pointerId);
    if (!st) return;
    pointers.delete(e.pointerId);
    if (cancelled) return;
    var dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      navigate(dx < 0 ? 1 : -1);
      return;
    }
    if (Date.now() - st.t < 800 && Math.hypot(dx, dy) < 28 && st.target) {
      var type = st.target.getAttribute('data-tap');
      if (type === 'letter') tapLetter();
      else if (type === 'object') tapObject();
      else if (type === 'decor') tapDecor(st.target);
    }
  }
  stage.addEventListener('pointerup', function (e) { finishPointer(e, false); });
  stage.addEventListener('pointercancel', function (e) { finishPointer(e, true); });

  /* gentle parallax on decor while the finger/mouse drifts (desktop) */
  var parallaxRaf = false;
  stage.addEventListener('pointermove', function (e) {
    if (pointers.size || parallaxRaf) return;
    parallaxRaf = true;
    var rx = (e.clientX / window.innerWidth - 0.5) * 2;
    var ry = (e.clientY / window.innerHeight - 0.5) * 2;
    requestAnimationFrame(function () {
      parallaxRaf = false;
      decorLayer.style.transform = 'translate3d(' + (rx * -6).toFixed(1) + 'px,' + (ry * -3).toFixed(1) + 'px,0)';
    });
  });

  /* home decor taps */
  $('homeDecor').addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-tap="decor"]') : null;
    if (el) tapDecor(el);
  });

  /* ---------- buttons ---------- */

  $('btnAZ').addEventListener('click', function () { enterMode('az'); });
  $('btnVowel').addEventListener('click', function () { enterMode('vowel'); });
  $('homeBtn').addEventListener('click', goHome);
  $('prevBtn').addEventListener('click', function () { navigate(-1); });
  $('nextBtn').addEventListener('click', function () { navigate(1); });
  if (azMenuBtn) azMenuBtn.addEventListener('click', openAzMenu);
  if ($('azCloseBtn')) $('azCloseBtn').addEventListener('click', closeAzMenu);
  if (azMenu) azMenu.addEventListener('pointerdown', function (e) { if (e.target === azMenu) closeAzMenu(); });
  if (azBoardBtn) azBoardBtn.addEventListener('click', openAzBoard);
  if ($('azBoardClose')) $('azBoardClose').addEventListener('click', closeAzBoard);
  if (azBoard) azBoard.addEventListener('pointerdown', function (e) { if (e.target === azBoard) closeAzBoard(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (azBoard && !azBoard.hidden) closeAzBoard(); else closeAzMenu();
  });
  document.querySelectorAll('.vowel-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      Audio.ensure();
      clearAutoAdvance();
      state.vowelIdx = parseInt(btn.getAttribute('data-vowel'), 10);
      Audio.setScene(currentEntry().theme);
      Audio.playSfx('celebration');
      renderLesson();
      speakEntry('phrase', 300);
    });
  });

  /* first-gesture unlock (autoplay policy) */
  document.addEventListener('pointerdown', function () { Audio.ensure(); }, { passive: true });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- Parent Corner ---------- */

  var parentBtn = $('parentBtn'), parentPanel = $('parentPanel');
  var holdTimer = null, openedByHold = false;
  function openParent() { clearAutoAdvance(); syncParentUI(); parentPanel.hidden = false; }
  function closeParent() { parentPanel.hidden = true; }
  parentBtn.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    Audio.ensure();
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

  var musicToggle = $('musicToggle'), sfxToggle = $('sfxToggle'), voiceToggle = $('voiceToggle'), volumeSlider = $('volumeSlider');
  var speedSlow = $('speedSlow'), speedNormal = $('speedNormal');
  function setSwitch(el, on) { el.setAttribute('aria-checked', on ? 'true' : 'false'); }
  function syncParentUI() {
    var s = Audio.settings;
    setSwitch(musicToggle, s.music);
    setSwitch(sfxToggle, s.sfx);
    setSwitch(voiceToggle, s.voice);
    volumeSlider.value = String(Math.round(s.volume * 100));
    speedSlow.classList.toggle('is-on', s.rate < 0.87);
    speedNormal.classList.toggle('is-on', s.rate >= 0.87);
  }
  musicToggle.addEventListener('click', function () {
    Audio.ensure();
    var on = musicToggle.getAttribute('aria-checked') !== 'true';
    Audio.setMusicEnabled(on); setSwitch(musicToggle, on);
  });
  sfxToggle.addEventListener('click', function () {
    Audio.ensure();
    var on = sfxToggle.getAttribute('aria-checked') !== 'true';
    Audio.setSfxEnabled(on); setSwitch(sfxToggle, on);
    if (on) Audio.playSfx('sparkle');
  });
  voiceToggle.addEventListener('click', function () {
    Audio.ensure();
    var on = voiceToggle.getAttribute('aria-checked') !== 'true';
    Audio.setVoiceEnabled(on); setSwitch(voiceToggle, on);
  });
  volumeSlider.addEventListener('input', function () {
    Audio.ensure();
    Audio.setVolume(parseInt(volumeSlider.value, 10) / 100);
  });
  speedSlow.addEventListener('click', function () { Audio.setRate(0.78); syncParentUI(); });
  speedNormal.addEventListener('click', function () { Audio.setRate(0.95); syncParentUI(); });
  $('parentClose').addEventListener('click', closeParent);
  parentPanel.addEventListener('pointerdown', function (e) { if (e.target === parentPanel) closeParent(); });
  $('menuBtn').addEventListener('click', function () { closeParent(); goHome(); });

  /* ---------- boot ---------- */

  buildHomeDecor();
  syncParentUI();
})();
