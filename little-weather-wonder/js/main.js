/* ============================================================
   Little Weather Wonder – Goo Goo Gaga's Magical Weather World
   Tap & swipe only. Five weather worlds (Cerah, Hujan, Angin,
   Pelangi, Malam) with Goo Goo Gaga always beside the child.
   No scores, timers, mistakes or game over — every touch is a
   little discovery. Audio starts after the first gesture.
   ============================================================ */
(function () {
  'use strict';

  var WX = window.WX_DATA;
  var ART = WX.ART;
  var Audio = window.WXAudio;
  var MASCOT_DIR = '../gugu-gaga/assets/mascot/';
  var EXPR_CYCLE = ['senang', 'terkejut', 'jatuh_cinta', 'usil', 'terharu', 'malu', 'bingung', 'ngantuk'];
  var DOCK_H = 94;

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var homeScreen = $('homeScreen');
  var playScreen = $('playScreen');
  var stage = $('stage');
  var decorLayer = $('decorLayer');
  var playLayer = $('playLayer');
  var fxLayer = $('fxLayer');
  var veil = $('transitionVeil');
  var dockBtns = Array.prototype.slice.call(document.querySelectorAll('.dock-btn'));
  var homeMascot = $('homeMascot');
  var homeMascotImg = homeMascot ? homeMascot.querySelector('img') : null;
  var mascotWrap = $('mascotWrap');
  var mascotBody = $('mascotBody');
  var mascotImg = $('mascotImg');

  var mode = 'home';
  var started = false;
  var currentWorld = 'sunny';
  var activePointers = {};
  var lastInteraction = Date.now();
  var lastMascotTap = 0;
  var lastTrailAt = 0;
  var lastGustAt = 0;
  var lastGustPoint = null;
  var lastWhooshAt = 0;
  var lastMillSoundAt = 0;
  var greeted = false;
  var reactCount = 0;
  var leanTimer = null;
  var exprIdx = 0;
  var baseExpr = 'senang';
  var exprTimer = null;
  var loadedMascot = { senang: true };

  var phraseIdx = {};
  var lastSpeechAt = 0;
  var lastPhraseAt = {};
  var rainLevel = 1;
  var litBands = {};
  var rainbowCelebrated = false;
  var liveButterflies = 0;
  var windState = { base: 50, current: 50, angle: 0 };

  /* ---------------- helpers ---------------- */

  function ensureAudio() {
    if (Audio.ensure()) started = true;
  }
  function touch() { lastInteraction = Date.now(); }

  function restartAnim(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms || 700);
  }

  function centerOf(el) {
    if (!el || !el.getBoundingClientRect) return { x: window.innerWidth / 2, y: window.innerHeight / 2, w: 0, h: 0 };
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }

  function toLocal(container, x, y) {
    var r = container.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  }

  function spawnParticles(container, x, y, opts) {
    if (!container) return;
    opts = opts || {};
    var chars = opts.chars || ['★', '♪', '♥'];
    var count = opts.count || 10;
    var spread = opts.spread || 110;
    var p = toLocal(container, x, y);
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'particle';
      s.textContent = pick(chars);
      var size = (opts.sizeMin || 15) + Math.random() * ((opts.sizeMax || 26) - (opts.sizeMin || 15));
      s.style.fontSize = size + 'px';
      s.style.left = p.x + 'px';
      s.style.top = p.y + 'px';
      if (opts.color) s.style.color = opts.color;
      container.appendChild(s);
      var ang = Math.random() * Math.PI * 2;
      var dist = spread * (0.35 + Math.random() * 0.75);
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist * 0.7 - (opts.rise || 46);
      var rot = (Math.random() * 120 - 60) + 'deg';
      var anim = s.animate([
        { transform: 'translate(-50%,-50%) rotate(0deg) scale(.6)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) rotate(' + rot + ') scale(1.1)', opacity: 0 }
      ], { duration: 750 + Math.random() * 450, easing: 'cubic-bezier(.2,.7,.3,1)' });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(s);
      setTimeout((function (node) { return function () { if (node.parentNode) node.remove(); }; })(s), 1500);
    }
  }

  function burstAtElement(el, chars, count, opts) {
    if (!el) return;
    var c = centerOf(el);
    var o = { chars: chars, count: count || 9, spread: 100, rise: 50 };
    if (opts) for (var k in opts) o[k] = opts[k];
    spawnParticles(fxLayer, c.x, c.y, o);
  }

  function rippleAt(clientX) {
    if (!fxLayer) return;
    var r = fxLayer.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'ripple';
    s.style.left = (clientX - r.left) + 'px';
    s.style.top = (r.height - DOCK_H - 52) + 'px';
    fxLayer.appendChild(s);
    var anim = s.animate([
      { transform: 'translate(-50%,-50%) scale(.35)', opacity: .95 },
      { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }
    ], { duration: 950, easing: 'ease-out' });
    anim.onfinish = function () { s.remove(); };
    setTimeout(function () { if (s.parentNode) s.remove(); }, 1400);
  }

  function speakPhrase(key, text, cooldownMs, force) {
    var now = Date.now();
    if (cooldownMs && lastPhraseAt[key] && now - lastPhraseAt[key] < cooldownMs) return;
    /* No global gap gate: a new tap's narration stops the previous one
       (inside Audio.speak); spam is limited by per-phrase cooldowns. */
    lastSpeechAt = now;
    lastPhraseAt[key] = now;
    Audio.speak(key, text);
  }

  /* ---------------- Goo Goo Gaga, always alongside ---------------- */

  function setMascotExpression(name) {
    var imgs = [homeMascotImg, mascotImg];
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
    EXPR_CYCLE.forEach(function (n) {
      if (loadedMascot[n]) return;
      var im = new Image();
      im.onload = function () { loadedMascot[n] = true; };
      im.src = MASCOT_DIR + n + '.png';
    });
  }

  function mascotReact(kind, x) {
    if (!mascotBody) return;
    reactCount++;
    var cls = reactCount % 3 === 0 ? 'is-wave' : (reactCount % 3 === 1 ? 'is-jump' : 'is-spin');
    restartAnim(mascotBody, cls, 820);
    var exprMap = { sunny: 'terharu', rainy: 'terkejut', windy: 'usil', rainbow: 'jatuh_cinta', night: 'ngantuk' };
    var expr = exprMap[kind] || 'senang';
    if (kind === 'hide') expr = 'ngantuk';
    tempExpression(expr, kind === 'night' || kind === 'hide' ? 1600 : 1100);
    if (kind === 'hide') restartAnim(mascotBody, 'is-hiding', 980);
    if (typeof x === 'number' && mascotWrap) {
      var r = mascotWrap.getBoundingClientRect();
      var lean = clamp((x - (r.left + r.width / 2)) / 28, -22, 22);
      mascotWrap.style.transform = 'translateX(' + lean.toFixed(1) + 'px)';
      if (leanTimer) clearTimeout(leanTimer);
      leanTimer = setTimeout(function () { if (mascotWrap) mascotWrap.style.transform = ''; }, 1300);
    }
    var c = centerOf(mascotWrap);
    spawnParticles(fxLayer, c.x, c.y - c.h * 0.22, { chars: ['♥', '★'], count: 5, spread: 70, sizeMin: 13, sizeMax: 20, rise: 60 });
  }

  function mascotTap(el, isHome) {
    ensureAudio();
    touch();
    lastMascotTap = Date.now();
    exprIdx = (exprIdx + 1) % EXPR_CYCLE.length;
    baseExpr = EXPR_CYCLE[exprIdx];
    if (exprTimer) { clearTimeout(exprTimer); exprTimer = null; }
    setMascotExpression(baseExpr);
    var body = isHome ? (el ? el.querySelector('.mascot-bob') : null) : mascotBody;
    if (body) {
      reactCount++;
      restartAnim(body, reactCount % 2 ? 'is-jump' : 'is-spin', 780);
    }
    Audio.playMascotVoice();
    var c = centerOf(el);
    spawnParticles(isHome ? $('homeFx') : fxLayer, c.x, c.y, { chars: ['♥', '★', '♪'], count: 13, spread: 100, sizeMin: 14, sizeMax: 24, rise: 70 });
    if (navigator.vibrate) navigator.vibrate(14);
  }

  if (homeMascot) {
    homeMascot.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      mascotTap(homeMascot, true);
      if (!greeted) {
        greeted = true;
        setTimeout(function () { speakPhrase('halo', WX.TEXT.halo, 0, true); }, 450);
      }
    });
  }
  if (mascotWrap) {
    mascotWrap.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      mascotTap(mascotWrap, false);
    });
  }

  /* ---------------- world builders ---------------- */

  function inst(kind, id, label, cls, style, inner, extra) {
    return '<div class="instrument ' + cls + '" role="button" tabindex="0" aria-label="' + label + '" data-trigger="1" data-trigger-id="' + id + '" data-kind="' + kind + '" ' + (extra || '') + ' style="' + style + '">' + inner + '</div>';
  }
  function art(cls, svg) { return '<div class="art ' + cls + '">' + svg + '</div>'; }

  function buildSunny() {
    var h = '';
    h += inst('sun', 'sunny-sun', 'Matahari', 'sun-trigger face-happy', 'right:4%;top:6%;width:min(37vmin,245px)', art('bob-slow', ART.sun()), 'data-face="happy"');
    h += inst('cloud', 'sunny-cloud-1', 'Awan', 'cloud',
      'left:3%;top:8%;width:min(33vmin,215px)', art('float-a', ART.cloud(false)), 'data-drag="1" data-maxx="70" data-mx="0"');
    h += inst('cloud', 'sunny-cloud-2', 'Awan', 'cloud',
      'left:36%;top:5%;width:min(26vmin,170px)', art('float-b', ART.cloud(false)), 'data-drag="1" data-maxx="60" data-mx="0"');
    h += inst('cloud', 'sunny-cloud-3', 'Awan', 'cloud',
      'left:58%;top:20%;width:min(22vmin,145px)', art('float-c', ART.cloud(false)), 'data-drag="1" data-maxx="55" data-mx="0"');
    h += inst('bird', 'sunny-bird', 'Burung', 'bird-trigger',
      'left:2%;top:30%;width:min(25vmin,155px)', art('bob-a', ART.bird()), '');
    h += inst('butterfly', 'sunny-butterfly', 'Kupu-kupu', 'butterfly',
      'left:47%;top:38%;width:min(16vmin,98px)', art('flutter', ART.butterfly('#FF8FAB')), '');
    h += inst('flower', 'sunny-flower-1', 'Bunga', 'flower',
      'left:3%;bottom:calc(var(--dock-h) + var(--safe-b) + 10px);width:min(24vmin,150px)', art('sway-a', ART.flower(WX.FLOWER_COLORS[0], false)), 'data-color-idx="0" data-tulip="0"');
    h += inst('flower', 'sunny-flower-2', 'Bunga', 'flower',
      'left:24%;bottom:calc(var(--dock-h) + var(--safe-b) + 2px);width:min(21vmin,132px)', art('sway-b', ART.flower(WX.FLOWER_COLORS[3], true)), 'data-color-idx="3" data-tulip="1"');
    h += inst('flower', 'sunny-flower-3', 'Bunga', 'flower',
      'left:39%;bottom:calc(var(--dock-h) + var(--safe-b) + 16px);width:min(22vmin,140px)', art('sway-a', ART.flower(WX.FLOWER_COLORS[1], false)), 'data-color-idx="1" data-tulip="0"');
    h += inst('grass', 'sunny-grass-1', 'Rumput', 'grass-trigger',
      'left:55%;bottom:calc(var(--dock-h) + var(--safe-b) + 4px);width:min(18vmin,115px)', art('sway-b', ART.grass()), '');
    h += inst('grass', 'sunny-grass-2', 'Rumput', 'grass-trigger',
      'left:70%;bottom:calc(var(--dock-h) + var(--safe-b) + 8px);width:min(15vmin,95px)', art('sway-a', ART.grass()), '');
    return h;
  }

  function puddleHTML() {
    return '<div class="art bob-a"><svg viewBox="0 0 220 90" aria-hidden="true">' +
      '<ellipse cx="110" cy="46" rx="102" ry="37" fill="#7DD3FC" stroke="#38BDF8" stroke-width="5"/>' +
      '<ellipse cx="110" cy="38" rx="70" ry="20" fill="#BAE6FD" opacity=".85"/>' +
      '<path d="M82 42q8-7 16 0M122 42q8-7 16 0" fill="none" stroke="#075985" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M98 56q12 8 24 0" fill="none" stroke="#075985" stroke-width="4" stroke-linecap="round"/></svg></div>';
  }

  function buildRainy() {
    var h = '';
    h += inst('raincloud', 'rainy-cloud', 'Awan hujan', 'raincloud',
      'left:50%;top:4%;width:min(55vmin,355px)', art('float-a', ART.cloud(true)), 'data-drag="1" data-maxx="40" data-mx="0"');
    var drops = [[7, 40], [21, 53], [37, 41], [54, 55], [70, 43], [84, 52]];
    drops.forEach(function (pos, i) {
      h += inst('raindrop', 'rainy-drop-' + i, 'Titik air', 'raindrop',
        'left:' + pos[0] + '%;top:' + pos[1] + '%;width:min(11vmin,66px)', art(i % 2 ? 'bob-b' : 'bob-a', ART.drop()), 'data-idx="' + i + '"');
    });
    h += inst('puddle', 'rainy-puddle-1', 'Genangan air', 'puddle',
      'left:4%;bottom:calc(var(--dock-h) + var(--safe-b) + 14px);width:min(35vmin,225px)', puddleHTML(), '');
    h += inst('puddle', 'rainy-puddle-2', 'Genangan air', 'puddle',
      'left:38%;bottom:calc(var(--dock-h) + var(--safe-b) + 4px);width:min(30vmin,195px)', puddleHTML(), '');
    h += inst('umbrella', 'rainy-umbrella', 'Payung', 'umbrella is-open',
      'right:5%;top:29%;width:min(29vmin,185px)', art('sway-a', ART.umbrella('#FF6B6B')), '');
    h += inst('frog', 'rainy-frog', 'Katak', 'frog',
      'left:25%;bottom:calc(var(--dock-h) + var(--safe-b) + 36px);width:min(24vmin,150px)', art('bob-a', ART.frog()), '');
    h += inst('snail', 'rainy-snail', 'Siput', 'snail',
      'left:58%;bottom:calc(var(--dock-h) + var(--safe-b) + 12px);width:min(21vmin,135px)', art('sway-b', ART.snail()), 'data-mx="0"');
    return h;
  }

  function buildWindy() {
    var h = '';
    h += inst('windmill', 'windy-mill', 'Kincir angin', 'windmill',
      'left:3%;top:11%;width:min(33vmin,205px)', art('sway-a', ART.windmill()), 'data-speed="1"');
    h += inst('kite', 'windy-kite', 'Layang-layang', 'kite',
      'right:7%;top:8%;width:min(27vmin,175px)', art('kite-bob', ART.kite('#FF6B6B')), 'data-drag="1" data-mx="0" data-my="0" data-maxx="170" data-maxy="110"');
    h += inst('cloud', 'windy-cloud-1', 'Awan', 'cloud',
      'left:27%;top:5%;width:min(27vmin,175px)', art('float-b', ART.cloud(false)), 'data-drag="1" data-maxx="90" data-mx="0"');
    h += inst('cloud', 'windy-cloud-2', 'Awan', 'cloud',
      'left:52%;top:17%;width:min(23vmin,150px)', art('float-c', ART.cloud(false)), 'data-drag="1" data-maxx="90" data-mx="0"');
    h += inst('tree', 'windy-tree-1', 'Pohon', 'tree-trigger',
      'right:26%;top:30%;width:min(28vmin,175px)', art('sway-a', ART.tree()), '');
    h += inst('tree', 'windy-tree-2', 'Pohon', 'tree-trigger',
      'left:30%;bottom:calc(var(--dock-h) + var(--safe-b) + 14px);width:min(30vmin,190px)', art('sway-b', ART.tree()), '');
    h += inst('dandelion', 'windy-dandelion', 'Bunga dandelion', 'dandelion',
      'left:10%;bottom:calc(var(--dock-h) + var(--safe-b) + 8px);width:min(20vmin,130px)', art('sway-b', ART.dandelion()), '');
    h += inst('flower', 'windy-flower', 'Bunga', 'flower',
      'left:52%;bottom:calc(var(--dock-h) + var(--safe-b) + 6px);width:min(20vmin,128px)', art('sway-a', ART.flower(WX.FLOWER_COLORS[1], true)), 'data-color-idx="1" data-tulip="1"');
    var leaves = [[15, 66], [29, 76], [47, 63], [63, 78], [80, 68]];
    var leafColors = ['#57C96B', '#FFB35C', '#7ED491', '#FF9F43', '#A8E063'];
    leaves.forEach(function (pos, i) {
      h += inst('leaf', 'windy-leaf-' + i, 'Daun', 'leaf-trigger',
        'left:' + pos[0] + '%;top:' + pos[1] + '%;width:min(13vmin,78px)', art(i % 2 ? 'bob-b' : 'bob-a', ART.leaf(leafColors[i])), 'data-lx="' + pos[0] + '" data-ly="' + pos[1] + '" data-idx="' + i + '"');
    });
    return h;
  }

  var POT_SVG = '<svg viewBox="0 0 160 150" aria-hidden="true">' +
    '<path d="M28 54 h104 l-10 72 a14 14 0 0 1 -14 12 H52 a14 14 0 0 1 -14-12Z" fill="#B45309" stroke="#92400E" stroke-width="5" stroke-linejoin="round"/>' +
    '<ellipse cx="80" cy="54" rx="52" ry="14" fill="#F59E0B" stroke="#92400E" stroke-width="4"/>' +
    '<g fill="#FFD93D" stroke="#F4A900" stroke-width="3"><circle cx="52" cy="46" r="10"/><circle cx="80" cy="38" r="11"/><circle cx="108" cy="46" r="10"/><circle cx="66" cy="50" r="9"/><circle cx="94" cy="50" r="9"/></g>' +
    '<path d="M62 92h36" stroke="#FDE68A" stroke-width="8" stroke-linecap="round"/></svg>';

  function buildRainbow() {
    var bands = '';
    WX.RAINBOW_BANDS.forEach(function (b, i) {
      var r = 290 - i * 38;
      bands += '<path class="rainbow-band" data-trigger="1" data-painted="1" data-trigger-id="rainbow-band-' + i + '" data-kind="rainbow-band" data-band="' + i + '" data-phrase="' + b.phrase + '" data-text="' + b.text + '" style="--band:' + b.color + ';--i:' + i + '" d="M' + (300 - r) + ' 322 A' + r + ' ' + r + ' 0 0 1 ' + (300 + r) + ' 322" aria-label="Pelangi ' + b.text + '"/>';
    });
    var h = '<div class="rainbow-wrap" aria-label="Pelangi warna-warni"><svg class="rainbow-svg" viewBox="0 0 600 340" aria-hidden="true">' + bands + '</svg>';
    h += inst('potgold', 'rainbow-pot', 'Pot emas', 'potgold',
      'left:50%;bottom:-5%;width:19%', art('bob-a', POT_SVG), '');
    h += '</div>';
    h += inst('colorcloud', 'rainbow-cloud-1', 'Awan warna', 'cloud colorcloud',
      'left:1%;bottom:calc(var(--dock-h) + var(--safe-b) + 8px);width:min(27vmin,175px)', art('float-a', ART.cloud(false)), 'data-drag="1" data-maxx="60" data-mx="0" data-color-idx="0"');
    h += inst('colorcloud', 'rainbow-cloud-2', 'Awan warna', 'cloud colorcloud',
      'right:15%;top:41%;width:min(24vmin,160px)', art('float-b', ART.cloud(false)), 'data-drag="1" data-maxx="60" data-mx="0" data-color-idx="0"');
    h += inst('star', 'rainbow-star-1', 'Bintang', 'star-trigger',
      'left:8%;top:8%;width:min(13vmin,80px)', art('twinkle-a', ART.star()), 'data-idx="1"');
    h += inst('star', 'rainbow-star-2', 'Bintang', 'star-trigger',
      'left:44%;top:4%;width:min(11vmin,68px)', art('twinkle-b', ART.star()), 'data-idx="3"');
    h += inst('star', 'rainbow-star-3', 'Bintang', 'star-trigger',
      'right:9%;top:12%;width:min(12vmin,74px)', art('twinkle-a', ART.star()), 'data-idx="5"');
    h += inst('flower', 'rainbow-flower-1', 'Bunga ajaib', 'flower magical',
      'left:22%;bottom:calc(var(--dock-h) + var(--safe-b) + 4px);width:min(22vmin,140px)', art('sway-a', ART.flower(WX.FLOWER_COLORS[4], false)), 'data-color-idx="4" data-tulip="0" data-magical="1"');
    h += inst('flower', 'rainbow-flower-2', 'Bunga ajaib', 'flower magical',
      'left:60%;bottom:calc(var(--dock-h) + var(--safe-b) + 10px);width:min(20vmin,128px)', art('sway-b', ART.flower(WX.FLOWER_COLORS[2], true)), 'data-color-idx="2" data-tulip="1" data-magical="1"');
    h += inst('butterfly', 'rainbow-butterfly-1', 'Kupu-kupu', 'butterfly',
      'left:30%;top:30%;width:min(15vmin,92px)', art('flutter', ART.butterfly('#9B7BFF')), '');
    h += inst('butterfly', 'rainbow-butterfly-2', 'Kupu-kupu', 'butterfly',
      'right:22%;top:36%;width:min(13vmin,80px)', art('flutter', ART.butterfly('#3FB8CC')), '');
    return h;
  }

  function buildNight() {
    var h = '';
    h += inst('moon', 'night-moon', 'Bulan', 'moon-trigger face-sleepy',
      'right:5%;top:6%;width:min(34vmin,225px)', art('bob-slow', ART.moon()), 'data-face="sleepy"');
    var stars = [[7, 9, 13], [20, 20, 10], [34, 7, 12], [52, 14, 9], [63, 5, 13], [78, 24, 10]];
    stars.forEach(function (st, i) {
      h += inst('star', 'night-star-' + i, 'Bintang', 'star-trigger',
        'left:' + st[0] + '%;top:' + st[1] + '%;width:min(' + st[2] + 'vmin,84px)', art(i % 2 ? 'twinkle-b' : 'twinkle-a', ART.star()), 'data-idx="' + i + '"');
    });
    h += inst('cloud', 'night-cloud-1', 'Awan', 'cloud',
      'left:14%;top:13%;width:min(29vmin,185px)', art('float-a', ART.cloud(false)), 'data-drag="1" data-maxx="150" data-mx="0"');
    h += inst('cloud', 'night-cloud-2', 'Awan', 'cloud',
      'left:42%;top:26%;width:min(24vmin,155px)', art('float-b', ART.cloud(false)), 'data-drag="1" data-maxx="150" data-mx="0"');
    var flies = [[18, 52], [34, 62], [55, 48], [68, 64], [82, 44]];
    flies.forEach(function (pos, i) {
      h += '<div class="instrument firefly" role="button" tabindex="0" aria-label="Kunang-kunang" data-trigger="1" data-trigger-id="night-fly-' + i + '" data-kind="firefly" data-drag="1" data-lx="' + pos[0] + '" data-ly="' + pos[1] + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%"><span class="firefly-inner"><span class="firefly-core"></span></span></div>';
    });
    h += inst('bunny', 'night-bunny', 'Kelinci tidur', 'bunny',
      'left:5%;bottom:calc(var(--dock-h) + var(--safe-b) + 10px);width:min(30vmin,190px)', art('bob-a', ART.bunny()), '');
    h += inst('owl', 'night-owl', 'Burung hantu', 'owl',
      'left:5%;top:26%;width:min(22vmin,140px)', art('sway-a', ART.owl()), '');
    return h;
  }

  var BUILDERS = { sunny: buildSunny, rainy: buildRainy, windy: buildWindy, rainbow: buildRainbow, night: buildNight };

  function decorFor(id) {
    var hills = '<svg class="decor-hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 210 Q260 110 560 200 T1200 190 V300 H0Z" opacity=".8"/><path d="M0 252 Q340 172 720 240 T1200 235 V300 H0Z" opacity=".95"/></svg>';
    var h = hills;
    if (id === 'sunny' || id === 'windy') {
      h += '<span class="decor-cloud dc1"></span><span class="decor-cloud dc2"></span>';
    }
    if (id === 'rainy') {
      var spans = '';
      for (var i = 0; i < 28; i++) {
        spans += '<span style="left:' + (2 + (i * 37) % 96) + '%;animation-delay:-' + ((i * 0.13) % 1).toFixed(2) + 's;animation-duration:' + (0.75 + (i % 5) * 0.09).toFixed(2) + 's"></span>';
      }
      h += '<div class="rain-layer lvl1">' + spans + '</div>';
    }
    if (id === 'windy') {
      for (var j = 0; j < 4; j++) {
        h += '<span class="falling-leaf fl-' + j + '" style="animation-delay:' + (j * 2.7) + 's;left:' + (12 + j * 22) + '%"></span>';
      }
    }
    if (id === 'rainbow') {
      for (var k = 0; k < 8; k++) {
        h += '<span class="spark-star" style="left:' + (6 + k * 12) + '%;top:' + (8 + (k % 3) * 9) + '%;animation-delay:' + (k * 0.45).toFixed(2) + 's">★</span>';
      }
    }
    if (id === 'night') {
      for (var m = 0; m < 26; m++) {
        var sz = 4 + (m % 3) * 2;
        h += '<span class="sky-star" style="left:' + ((m * 41) % 96 + 1) + '%;top:' + ((m * 29) % 46 + 3) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + ((m % 7) * 0.6).toFixed(1) + 's"></span>';
      }
      h += '<span class="shooting-star"></span>';
    }
    return h;
  }

  /* ---------------- live butterflies ---------------- */

  function spawnButterfly() {
    if (liveButterflies >= 2 || !playLayer) return;
    liveButterflies++;
    var colors = ['#FF8FAB', '#9B7BFF', '#3FB8CC', '#FFB35C'];
    var el = document.createElement('div');
    el.className = 'instrument butterfly butterfly-live';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Kupu-kupu');
    el.setAttribute('data-trigger', '1');
    el.setAttribute('data-trigger-id', 'live-butterfly-' + Date.now() + '-' + liveButterflies);
    el.setAttribute('data-kind', 'butterfly');
    el.style.left = '-6%';
    el.style.top = (22 + Math.random() * 22) + '%';
    el.style.width = 'min(14vmin,88px)';
    el.innerHTML = art('flutter', ART.butterfly(pick(colors)));
    playLayer.appendChild(el);
    var w = window.innerWidth;
    var anim = el.animate([
      { transform: 'translate(0,0)' },
      { transform: 'translate(' + (w * 0.45) + 'px,-46px)' },
      { transform: 'translate(' + (w * 0.75) + 'px,18px)' },
      { transform: 'translate(' + (w * 1.15) + 'px,-26px)' }
    ], { duration: 9500, easing: 'linear' });
    var done = function () {
      liveButterflies = Math.max(0, liveButterflies - 1);
      if (el.parentNode) el.remove();
    };
    if (anim) { anim.onfinish = done; setTimeout(done, 11000); }
    else setTimeout(done, 11000);
  }

  setInterval(function () {
    if (mode !== 'play' || document.hidden) return;
    if (currentWorld === 'sunny' || currentWorld === 'rainbow') spawnButterfly();
  }, 11000);

  /* ---------------- windmill spin loop ---------------- */

  var lastFrame = performance.now();
  function windLoop(now) {
    var dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    var blades = document.querySelector('.wm-blades');
    if (blades && currentWorld === 'windy' && mode === 'play') {
      windState.current += (windState.base - windState.current) * Math.min(1, dt * 0.35);
      windState.angle = (windState.angle + windState.current * dt) % 360;
      blades.style.transform = 'rotate(' + windState.angle.toFixed(1) + 'deg)';
    }
    requestAnimationFrame(windLoop);
  }
  requestAnimationFrame(windLoop);

  /* ---------------- triggering weather elements ---------------- */

  function cycleFace(el, faces) {
    var cur = el.getAttribute('data-face') || faces[0];
    var idx = (faces.indexOf(cur) + 1) % faces.length;
    var next = faces[idx];
    el.setAttribute('data-face', next);
    faces.forEach(function (f) { el.classList.remove('face-' + f); });
    el.classList.add('face-' + next);
    return next;
  }

  function setRainLevel(lvl, cloudEl) {
    rainLevel = lvl;
    var rl = decorLayer.querySelector('.rain-layer');
    if (rl) rl.className = 'rain-layer lvl' + lvl;
    Audio.setRainLevel(lvl);
    if (cloudEl) cloudEl.classList.toggle('is-surprised', lvl === 2);
  }

  function triggerEl(el, source, x, y) {
    if (!el) return false;
    ensureAudio();
    touch();
    var kind = el.getAttribute('data-kind');
    var evX = typeof x === 'number' ? x : centerOf(el).x;

    if (kind === 'sun') {
      var face = cycleFace(el, ['happy', 'laugh', 'surprised']);
      restartAnim(el, 'is-hit', 700);
      el.classList.add('is-glowing');
      setTimeout(function () { el.classList.remove('is-glowing'); }, 1000);
      Audio.playSunChime();
      burstAtElement(el, ['✦', '♪', '★'], 10);
      var sc = (phraseIdx.sun = (phraseIdx.sun || 0) + 1);
      if (sc % 2 === 1) speakPhrase('matahari', WX.VOICE.matahari.text, 0, true);
      else speakPhrase('terang', WX.TEXT.terang, 0, true);
      mascotReact('sunny', evX);
    } else if (kind === 'cloud') {
      restartAnim(el, 'is-hit', 650);
      var mx = parseFloat(el.getAttribute('data-mx') || '0') || 0;
      var maxx = parseFloat(el.getAttribute('data-maxx') || '70') || 70;
      mx = clamp(mx + (mx >= 0 ? -34 : 34), -maxx, maxx);
      el.setAttribute('data-mx', String(mx));
      el.style.transform = 'translateX(' + mx + 'px)';
      Audio.playSfx('poof');
      burstAtElement(el, ['•', '♪'], 6, { color: '#E0F2FE', spread: 80 });
      speakPhrase('awan', WX.TEXT.awan, 6000);
      mascotReact(currentWorld === 'night' ? 'hide' : currentWorld, evX);
    } else if (kind === 'colorcloud') {
      restartAnim(el, 'is-hit', 650);
      var ci = ((parseInt(el.getAttribute('data-color-idx') || '0', 10) || 0) + 1) % WX.CLOUD_COLORS.length;
      el.setAttribute('data-color-idx', String(ci));
      el.style.setProperty('--cloud', WX.CLOUD_COLORS[ci]);
      Audio.playSfx('poof');
      burstAtElement(el, ['●', '★'], 9, { color: WX.CLOUD_COLORS[ci], spread: 90 });
      mascotReact('rainbow', evX);
    } else if (kind === 'flower') {
      restartAnim(el, 'is-bloomed', 1500);
      if (el.getAttribute('data-magical') === '1') {
        var fi = ((parseInt(el.getAttribute('data-color-idx') || '0', 10) || 0) + 1) % WX.FLOWER_COLORS.length;
        el.setAttribute('data-color-idx', String(fi));
        var artEl = el.querySelector('.art');
        if (artEl) artEl.innerHTML = ART.flower(WX.FLOWER_COLORS[fi], el.getAttribute('data-tulip') === '1');
        Audio.playBell(1567.98);
      } else {
        Audio.playSfx('twinkle');
      }
      burstAtElement(el, ['✿', '♥', '♪'], 9);
      speakPhrase('bunga', WX.TEXT.bunga, 5000);
      if (Math.random() < 0.38) setTimeout(function () { spawnButterfly(); }, 350);
      mascotReact(currentWorld, evX);
    } else if (kind === 'butterfly') {
      restartAnim(el, 'is-hit', 750);
      Audio.playSfx('twinkle');
      burstAtElement(el, ['✿', '★', '♪'], 8);
      mascotReact(currentWorld, evX);
    } else if (kind === 'bird') {
      restartAnim(el, 'is-hit', 700);
      Audio.playBird();
      burstAtElement(el, ['♪', '★'], 7);
      speakPhrase('burung', WX.TEXT.burung, 6000);
      mascotReact(currentWorld, evX);
    } else if (kind === 'grass') {
      restartAnim(el, 'is-swaying', 1300);
      Audio.playSfx('rustle');
      mascotReact(currentWorld, evX);
    } else if (kind === 'raincloud') {
      var lvl = (rainLevel + 1) % 3;
      setRainLevel(lvl, el);
      restartAnim(el, 'is-hit', 650);
      Audio.playDroplet(lvl);
      Audio.playSfx('poof');
      burstAtElement(el, ['●', '♪'], 8, { color: '#7DD3FC' });
      var rc = (phraseIdx.rain = (phraseIdx.rain || 0) + 1);
      if (rc % 2 === 1) speakPhrase('hujan', WX.VOICE.hujan.text, 0, true);
      else speakPhrase('titik', WX.VOICE.titik.text, 0, true);
      mascotReact('rainy', evX);
    } else if (kind === 'raindrop') {
      restartAnim(el, 'is-hit', 600);
      Audio.playDroplet(parseInt(el.getAttribute('data-idx') || '0', 10) || 0);
      rippleAt(evX);
      burstAtElement(el, ['●'], 6, { color: '#38BDF8', count: 6 });
      speakPhrase('titik', WX.VOICE.titik.text, 2600);
      mascotReact('rainy', evX);
    } else if (kind === 'puddle') {
      restartAnim(el, 'is-hit', 650);
      Audio.playSfx('splash');
      var pc = centerOf(el);
      spawnParticles(fxLayer, pc.x, pc.y - pc.h * 0.2, { chars: ['●', '•'], count: 12, spread: 90, color: '#7DD3FC', rise: 80 });
      rippleAt(pc.x);
      var px = pc.x;
      setTimeout(function () { rippleAt(px); }, 160);
      mascotReact('rainy', evX);
    } else if (kind === 'umbrella') {
      var closed = el.classList.toggle('is-closed');
      el.classList.toggle('is-open', !closed);
      restartAnim(el, 'is-hit', 600);
      Audio.playSfx('pop');
      if (closed) setTimeout(function () { Audio.playSfx('boing'); }, 90);
      burstAtElement(el, ['★', '♪'], 7);
      mascotReact('rainy', evX);
    } else if (kind === 'frog') {
      restartAnim(el, 'is-hopping', 750);
      Audio.playFrog();
      burstAtElement(el, ['✿', '●'], 8);
      mascotReact('rainy', evX);
    } else if (kind === 'snail') {
      var smx = parseFloat(el.getAttribute('data-mx') || '0') || 0;
      smx = smx >= 0 ? -26 : 26;
      el.setAttribute('data-mx', String(smx));
      el.style.transform = 'translateX(' + smx + 'px)';
      Audio.playSfx('pop');
      burstAtElement(el, ['✿', '★'], 6);
      mascotReact('rainy', evX);
    } else if (kind === 'windmill') {
      var speeds = [0, 50, 140, 300];
      var si = ((parseInt(el.getAttribute('data-speed') || '1', 10) || 0) + 1) % speeds.length;
      el.setAttribute('data-speed', String(si));
      windState.base = speeds[si];
      if (windState.base === 0) windState.current = 0;
      var now = Date.now();
      if (windState.base > 0 && now - lastMillSoundAt > 700) { lastMillSoundAt = now; Audio.playSfx('whoosh'); }
      mascotReact('windy', evX);
    } else if (kind === 'kite') {
      restartAnim(el, 'is-hit', 750);
      Audio.playBell(2093);
      burstAtElement(el, ['♪', '★'], 8);
      mascotReact('windy', evX);
    } else if (kind === 'tree') {
      restartAnim(el, 'is-swaying', 1500);
      Audio.playSfx('rustle');
      burstAtElement(el, ['✿', '●'], 7, { color: '#57C96B' });
      speakPhrase('daun', WX.TEXT.daun, 5000);
      mascotReact('windy', evX);
    } else if (kind === 'leaf') {
      restartAnim(el, 'is-hit', 850);
      Audio.playSfx('rustle');
      mascotReact('windy', evX);
    } else if (kind === 'dandelion') {
      restartAnim(el, 'is-hit', 700);
      Audio.playSfx('twinkle');
      burstAtElement(el, ['•', '✿'], 12, { color: '#F1F5F9', spread: 120, rise: 30, sizeMin: 10, sizeMax: 17 });
      mascotReact('windy', evX);
    } else if (kind === 'rainbow-band') {
      var bi = parseInt(el.getAttribute('data-band') || '0', 10) || 0;
      el.classList.add('is-lit');
      setTimeout(function () { el.classList.remove('is-lit'); }, 1400);
      Audio.playRainbowNote(bi);
      burstAtElement(el, ['★', '●', '♪'], 9, { color: el.style.getPropertyValue('--band') || '#FFD93D' });
      speakPhrase(el.getAttribute('data-phrase'), el.getAttribute('data-text'), 1600);
      litBands[el.getAttribute('data-phrase')] = true;
      var litCount = Object.keys(litBands).length;
      if (litCount >= 3 && !rainbowCelebrated) {
        rainbowCelebrated = true;
        setTimeout(function () { speakPhrase('indah', WX.TEXT.indah, 0, true); }, 520);
      }
      mascotReact('rainbow', evX);
    } else if (kind === 'potgold') {
      restartAnim(el, 'is-hit', 800);
      Audio.playCoinArp();
      burstAtElement(el, ['★', '●', '♪'], 14, { color: '#FACC15', spread: 130 });
      if (!rainbowCelebrated) {
        rainbowCelebrated = true;
        setTimeout(function () { speakPhrase('indah', WX.TEXT.indah, 0, true); }, 520);
      }
      mascotReact('rainbow', evX);
    } else if (kind === 'star') {
      restartAnim(el, 'is-hit', 800);
      var bellScale = [1567.98, 1760, 2093, 2349.32, 2637.02, 3135.96];
      Audio.playBell(bellScale[Math.abs(parseInt(el.getAttribute('data-idx') || '0', 10) || 0) % bellScale.length]);
      burstAtElement(el, ['★', '✦'], 8, { color: '#FDE68A' });
      if (currentWorld === 'night') speakPhrase('bintang', WX.VOICE.bintang.text, 3000);
      mascotReact(currentWorld, evX);
    } else if (kind === 'moon') {
      cycleFace(el, ['sleepy', 'happy', 'surprised']);
      restartAnim(el, 'is-hit', 750);
      el.classList.add('is-glowing');
      setTimeout(function () { el.classList.remove('is-glowing'); }, 1300);
      Audio.playBell(392);
      burstAtElement(el, ['✦', '★'], 9, { color: '#FDE68A' });
      var mc = (phraseIdx.moon = (phraseIdx.moon || 0) + 1);
      if (mc % 2 === 1) speakPhrase('bulan', WX.VOICE.bulan.text, 0, true);
      else speakPhrase('malam', WX.TEXT.malam, 0, true);
      mascotReact('night', evX);
    } else if (kind === 'firefly') {
      var on = el.classList.toggle('is-lit');
      if (on) Audio.playGlow();
      else Audio.playSfx('pop');
      speakPhrase('kunang', WX.TEXT.kunang || 'Kunang-kunang!', 6000);
      mascotReact('night', evX);
    } else if (kind === 'bunny') {
      restartAnim(el, 'is-hit', 800);
      Audio.playSfx('soft');
      burstAtElement(el, ['z'], 3, { color: '#7DD3FC', sizeMin: 15, sizeMax: 22, rise: 90, spread: 40, count: 3 });
      mascotReact('night', evX);
    } else if (kind === 'owl') {
      restartAnim(el, 'is-hit', 850);
      Audio.playOwl();
      burstAtElement(el, ['♪', '★'], 7);
      mascotReact('night', evX);
    } else {
      burstAtElement(el, ['♪', '★'], 7);
      mascotReact(currentWorld, evX);
    }
    return true;
  }

  function elementFromGeometry(x, y) {
    var els = playLayer.querySelectorAll('[data-trigger]');
    var best = null, bestArea = Infinity;
    for (var i = 0; i < els.length; i++) {
      /* SVG rainbow bands are painted-stroke targets: geometry would
         mis-pick nested bboxes, so they resolve via elementsFromPoint. */
      if (els[i].getAttribute('data-painted') === '1') continue;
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
      el = elementFromGeometry(e.clientX, e.clientY);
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
    if (!el && e.target && e.target.closest) el = e.target.closest('[data-trigger]');
    return el;
  }

  function spawnTrail(e) {
    var conf = {
      sunny: { chars: ['✿', '♪', '★'] },
      rainy: { chars: ['●', '♪'], color: '#7DD3FC' },
      windy: { chars: ['✿', '●'], color: '#A7F3D0' },
      rainbow: { chars: ['★', '●', '♪'] },
      night: { chars: ['✦', '★'], color: '#FDE68A' }
    }[currentWorld] || { chars: ['♪', '★'] };
    spawnParticles(fxLayer, e.clientX, e.clientY, { chars: conf.chars, count: 1, spread: 18, sizeMin: 12, sizeMax: 19, rise: 55, color: conf.color });
  }

  function spawnWindStreaks(x, y, dx, dy) {
    var r = fxLayer.getBoundingClientRect();
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    for (var i = 0; i < 5; i++) {
      var s = document.createElement('span');
      s.className = 'wind-streak';
      s.style.left = (x - r.left + (Math.random() * 40 - 20)) + 'px';
      s.style.top = (y - r.top + (Math.random() * 50 - 25)) + 'px';
      s.style.width = (54 + Math.random() * 46) + 'px';
      s.style.transform = 'rotate(' + ang.toFixed(0) + 'deg)';
      fxLayer.appendChild(s);
      var dist = 190 + Math.random() * 130;
      var anim = s.animate([
        { transform: 'rotate(' + ang.toFixed(0) + 'deg) translateX(0)', opacity: 0 },
        { opacity: .95, offset: 0.25 },
        { transform: 'rotate(' + ang.toFixed(0) + 'deg) translateX(' + (dx * dist).toFixed(0) + 'px) translateY(' + (dy * dist * 0.55).toFixed(0) + 'px)', opacity: 0 }
      ], { duration: 750, easing: 'ease-out' });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(s);
      setTimeout((function (node) { return function () { if (node.parentNode) node.remove(); }; })(s), 1200);
    }
  }

  function scatterLeaves(dx, dy) {
    var leaves = playLayer.querySelectorAll('.leaf-trigger');
    Array.prototype.forEach.call(leaves, function (el, i) {
      var lx = parseFloat(el.getAttribute('data-lx') || '50') || 50;
      var ly = parseFloat(el.getAttribute('data-ly') || '70') || 70;
      var nx = clamp(lx + dx * 15 + (Math.random() * 10 - 5), 3, 90);
      var ny = clamp(ly + dy * 10 + (Math.random() * 8 - 4), 8, 82);
      el.setAttribute('data-lx', String(nx));
      el.setAttribute('data-ly', String(ny));
      el.style.left = nx + '%';
      el.style.top = ny + '%';
      restartAnim(el, 'is-hit', 850);
    });
  }

  function gust(x, y, dx, dy) {
    spawnWindStreaks(x, y, dx, dy);
    scatterLeaves(dx, dy);
    Array.prototype.forEach.call(playLayer.querySelectorAll('.tree-trigger, .flower, .grass-trigger'), function (el) {
      restartAnim(el, 'is-swaying', 1400);
    });
    var mag = Math.min(1, Math.sqrt(dx * dx + dy * dy));
    Audio.setWindGust(mag);
    var now = Date.now();
    if (now - lastWhooshAt > 800) { lastWhooshAt = now; Audio.playSfx('whoosh'); }
    speakPhrase('angin', WX.VOICE.angin.text, 6000);
  }

  playLayer.addEventListener('pointerdown', function (e) {
    var el = triggerTarget(e);
    if (el) {
      e.preventDefault();
      triggerEl(el, 'tap', e.clientX, e.clientY);
    }
    var st = { el: el, x: e.clientX || 0, y: e.clientY || 0, drag: null, baseMX: 0, baseMY: 0, baseLX: 0, baseLY: 0, moved: false };
    if (el && el.getAttribute('data-drag') === '1') {
      st.drag = el;
      st.baseMX = parseFloat(el.getAttribute('data-mx') || '0') || 0;
      st.baseMY = parseFloat(el.getAttribute('data-my') || '0') || 0;
      st.baseLX = parseFloat(el.getAttribute('data-lx') || '0') || 0;
      st.baseLY = parseFloat(el.getAttribute('data-ly') || '0') || 0;
    }
    activePointers[e.pointerId] = st;
    lastGustPoint = { x: st.x, y: st.y };
    if (!el) {
      spawnTrail(e);
      lastTrailAt = Date.now();
    }
  });

  playLayer.addEventListener('pointermove', function (e) {
    var st = activePointers[e.pointerId];
    if (!st) return;
    var now = Date.now();
    var dxAll = (e.clientX || 0) - st.x;
    var dyAll = (e.clientY || 0) - st.y;
    if (Math.abs(dxAll) + Math.abs(dyAll) > 6) st.moved = true;

    /* dragging: kite / clouds / fireflies follow the finger (forgiving clamps) */
    if (st.drag) {
      var el = st.drag;
      var kind = el.getAttribute('data-kind');
      if (kind === 'firefly') {
        var r = stage.getBoundingClientRect();
        var nx = clamp(st.baseLX + (dxAll / Math.max(1, r.width)) * 100, 3, 93);
        var ny = clamp(st.baseLY + (dyAll / Math.max(1, r.height)) * 100, 6, 86);
        el.style.left = nx + '%';
        el.style.top = ny + '%';
        el.setAttribute('data-lx', String(nx));
        el.setAttribute('data-ly', String(ny));
      } else {
        var maxX = parseFloat(el.getAttribute('data-maxx') || '140') || 140;
        var maxY = parseFloat(el.getAttribute('data-maxy') || '70') || 70;
        var mx = clamp(st.baseMX + dxAll, -maxX, maxX);
        var my = clamp(st.baseMY + dyAll * 0.6, -maxY, maxY);
        if (kind === 'cloud' || kind === 'colorcloud' || kind === 'raincloud') my = clamp(st.baseMY + dyAll * 0.3, -40, 40);
        if (kind === 'raincloud') {
          el.style.transform = 'translate(calc(-50% + ' + mx.toFixed(1) + 'px),' + my.toFixed(1) + 'px)';
        } else {
          el.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)';
        }
        el.setAttribute('data-mx', String(mx));
        el.setAttribute('data-my', String(my));
      }
    }

    /* windy world: any good swipe is a gust */
    if (currentWorld === 'windy' && lastGustPoint) {
      var gdx = (e.clientX || 0) - lastGustPoint.x;
      var gdy = (e.clientY || 0) - lastGustPoint.y;
      var dist = Math.sqrt(gdx * gdx + gdy * gdy);
      if (dist > 80) {
        gust(e.clientX, e.clientY, gdx / dist, gdy / dist);
        lastGustPoint = { x: e.clientX, y: e.clientY };
      }
    }

    /* windmill swipe boosts speed */
    if (st.el && st.el.getAttribute('data-kind') === 'windmill' && Math.abs(dxAll) + Math.abs(dyAll) > 40) {
      windState.current = Math.min(430, windState.current + 140);
      if (now - lastMillSoundAt > 700) { lastMillSoundAt = now; Audio.playSfx('whoosh'); }
    }

    /* glissando over other elements (not while dragging one) */
    if (!st.drag) {
      var el2 = triggerTarget(e);
      if (el2 && el2 !== st.el) {
        st.el = el2;
        triggerEl(el2, 'swipe', e.clientX, e.clientY);
      }
    }

    if (now - lastTrailAt > 60) {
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

  /* ---------------- navigation & world transitions ---------------- */

  function worldById(id) {
    var found = null;
    WX.WORLDS.forEach(function (w) { if (w.id === id) found = w; });
    return found;
  }

  function resetWorldState(id) {
    phraseIdx = {};
    litBands = {};
    rainbowCelebrated = false;
    rainLevel = 1;
    liveButterflies = 0;
    if (id === 'windy') { windState.base = 50; windState.current = 50; }
  }

  function openWorld(id, instant) {
    if (!BUILDERS[id]) id = 'sunny';
    ensureAudio();
    touch();
    function swap() {
      mode = 'play';
      currentWorld = id;
      homeScreen.hidden = true;
      playScreen.hidden = false;
      stage.className = 'stage world-' + id;
      playScreen.className = 'screen play-screen world-' + id;
      decorLayer.innerHTML = decorFor(id);
      playLayer.innerHTML = BUILDERS[id]();
      activePointers = {};
      lastGustPoint = null;
      resetWorldState(id);
      dockBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-world') === id); });
      Audio.setScene(worldById(id) ? worldById(id).scene : id);
      baseExpr = 'senang';
      exprIdx = 0;
      setMascotExpression('senang');
      if (mascotWrap) mascotWrap.style.transform = '';
      veil.classList.remove('is-on');
      Audio.playSfx('sparkle');
      var w = worldById(id);
      setTimeout(function () {
        if (w) speakPhrase(w.enter.key, w.enter.text, 0, true);
        mascotReact(id);
      }, 300);
    }
    if (instant || mode !== 'play') { swap(); return; }
    /* smooth magical transition: veil in, swap at peak, veil melts away */
    veil.classList.add('is-on');
    setTimeout(swap, 200);
  }

  function showHome() {
    mode = 'home';
    Audio._stopSpeech();
    playScreen.hidden = true;
    homeScreen.hidden = false;
    if (started) Audio.setScene('sunny');
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-world]'), function (btn) {
    btn.addEventListener('click', function () { openWorld(btn.getAttribute('data-open-world')); });
  });
  dockBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-world');
      if (id === currentWorld && mode === 'play') {
        ensureAudio();
        Audio.playSfx('sparkle');
        mascotReact(id);
      } else openWorld(id);
    });
  });
  var backHome = $('backHomeBtn');
  if (backHome) backHome.addEventListener('click', function () { ensureAudio(); Audio.playSfx('pop'); showHome(); });

  /* ---------------- Parent Corner (hold ⚙ for 2s) ---------------- */

  var parentBtn = $('parentBtn');
  var parentPanel = $('parentPanel');
  var holdTimer = null, openedByHold = false;

  function syncParentUI() {
    var s = Audio.settings;
    $('masterVol').value = Math.round(s.volume * 100);
    $('musicVol').value = Math.round(s.musicVolume * 100);
    $('sfxVol').value = Math.round(s.sfxVolume * 100);
    $('voiceVol').value = Math.round(s.voiceVolume * 100);
    $('musicToggle').setAttribute('aria-checked', String(s.music));
    $('sfxToggle').setAttribute('aria-checked', String(s.sfx));
    $('voiceToggle').setAttribute('aria-checked', String(s.voice));
  }
  function openParent() { syncParentUI(); parentPanel.hidden = false; }
  function closeParent() { parentPanel.hidden = true; }

  if (parentBtn) {
    parentBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      ensureAudio();
      parentBtn.classList.add('is-holding');
      holdTimer = setTimeout(function () {
        openedByHold = true;
        openParent();
      }, 2000);
    });
    function cancelHold() {
      if (holdTimer) clearTimeout(holdTimer);
      holdTimer = null;
      parentBtn.classList.remove('is-holding');
    }
    parentBtn.addEventListener('pointerup', cancelHold);
    parentBtn.addEventListener('pointercancel', cancelHold);
    parentBtn.addEventListener('pointerleave', cancelHold);
    parentBtn.addEventListener('click', function () {
      if (!openedByHold) { ensureAudio(); return; }
      openedByHold = false;
    });
  }

  function bindSlider(id, channel) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', function () {
      Audio.setVolume(channel, parseFloat(el.value) / 100);
    });
  }
  bindSlider('masterVol', 'master');
  bindSlider('musicVol', 'music');
  bindSlider('sfxVol', 'sfx');
  bindSlider('voiceVol', 'voice');

  function bindToggle(id, get, set) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('click', function () {
      set(!get());
      syncParentUI();
    });
  }
  bindToggle('musicToggle', function () { return Audio.settings.music; }, function (on) { Audio.setMusicEnabled(on); });
  bindToggle('sfxToggle', function () { return Audio.settings.sfx; }, function (on) { Audio.setSfxEnabled(on); });
  bindToggle('voiceToggle', function () { return Audio.settings.voice; }, function (on) { Audio.setVoiceEnabled(on); });

  var parentClose = $('parentClose');
  if (parentClose) parentClose.addEventListener('click', closeParent);
  if (parentPanel) parentPanel.addEventListener('pointerdown', function (e) { if (e.target === parentPanel) closeParent(); });
  var menuBtn = $('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () { closeParent(); showHome(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && parentPanel && !parentPanel.hidden) closeParent();
  });

  /* ---------------- idle life ---------------- */

  setInterval(function () {
    if (document.hidden) return;
    document.querySelectorAll('.mascot-bob').forEach(function (b) { restartAnim(b, 'is-blink', 200); });
  }, 4300);

  setInterval(function () {
    if (document.hidden || !started || mode !== 'play') return;
    if (Date.now() - lastMascotTap > 9000) {
      restartAnim(mascotBody, 'is-jump', 800);
      tempExpression(currentWorld === 'night' ? 'ngantuk' : (Math.random() < 0.5 ? 'terkejut' : 'usil'), 1300);
    }
  }, 7000);

  /* ---------------- boot ---------------- */

  function injectIcons() {
    dockBtns.forEach(function (b) {
      var slot = b.querySelector('.dock-icon-slot');
      if (slot) slot.innerHTML = WX.ICONS[b.getAttribute('data-world')] || '';
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-door-icon]'), function (el) {
      el.innerHTML = WX.ICONS[el.getAttribute('data-door-icon')] || '';
    });
    var hs = $('homeSun');
    if (hs) hs.innerHTML = ART.sun();
    Array.prototype.forEach.call(document.querySelectorAll('.home-flower'), function (el) {
      el.innerHTML = ART.flower(WX.FLOWER_COLORS[parseInt(el.getAttribute('data-color-idx') || '0', 10) || 0], el.getAttribute('data-tulip') === '1');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.home-butterfly'), function (el) {
      el.innerHTML = ART.butterfly(el.getAttribute('data-color') || '#FF8FAB');
    });
  }
  injectIcons();
  setMascotExpression('senang');
  setTimeout(preloadMascot, 1000);

  document.addEventListener('pointerdown', function () {
    ensureAudio();
    touch();
  }, { passive: true });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
})();
