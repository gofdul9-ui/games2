/* ============================================================
   My Little Phoebi – Phoebi Chubi's Virtual Pet World
   Feed, bathe, dress, play with and help Phoebi sleep.
   Tap & swipe only; no scores, timers, losing or punishment.
   Needs (hunger / cleanliness / energy / happiness) only ever
   drift gently and rest at kind floors — Phoebi is always
   fine, always loved, always ready to play.
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.WX_DATA;
  var ART = DATA.ART;
  var Audio = window.WXAudio;
  var EXPR_DIR = '../assets/phoebi/';
  var SAVE_KEY = 'my-little-phoebi-save-v1';
  var NEED_FLOOR = { hunger: 30, clean: 35, energy: 40, happiness: 45 };
  var SCARF_COLORS = ['#7C9DFF', '#FF8FAB', '#FF9F43', '#57C96B', '#B388FF'];

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  var stage = $('stage');
  var playScreen = $('playScreen');
  var decorLayer = $('decorLayer');
  var playLayer = $('playLayer');
  var fxLayer = $('fxLayer');
  var veil = $('roomVeil');
  var dockBtns = Array.prototype.slice.call(document.querySelectorAll('.dock-btn'));
  var phoebiWrap = $('phoebiWrap');
  var phoebiBody = $('phoebiBody');
  var phoebiImg = $('phoebiImg');
  var accHead = $('accHead');
  var accGlasses = $('accGlasses');
  var accScarf = $('accScarf');

  /* ---------------- save data (gentle care state) ---------------- */

  function defaultSave() {
    return {
      needs: { hunger: 75, clean: 82, energy: 85, happiness: 85 },
      acc: { hat: null, glasses: false, scarf: -1 },
      decor: { wallpaper: 'blue', rug: '#FBCFE8', lights: true }
    };
  }
  function loadSave() {
    var s = defaultSave();
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.needs) {
          ['hunger', 'clean', 'energy', 'happiness'].forEach(function (k) {
            if (typeof p.needs[k] === 'number') s.needs[k] = clamp(p.needs[k], NEED_FLOOR[k], 100);
          });
        }
        if (p && p.acc) {
          if (p.acc.hat === 'partyhat' || p.acc.hat === 'crown' || p.acc.hat === 'bow' || p.acc.hat === 'flowerclip') s.acc.hat = p.acc.hat;
          s.acc.glasses = p.acc.glasses === true;
          if (typeof p.acc.scarf === 'number') s.acc.scarf = clamp(Math.round(p.acc.scarf), -1, 4);
        }
        if (p && p.decor) {
          if (['blue', 'peach', 'mint'].indexOf(p.decor.wallpaper) >= 0) s.decor.wallpaper = p.decor.wallpaper;
          if (typeof p.decor.rug === 'string') s.decor.rug = p.decor.rug;
          s.decor.lights = p.decor.lights !== false;
        }
      }
    } catch (e) {}
    return s;
  }
  var save = loadSave();
  function saveData() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }
  function bumpNeeds(delta) {
    var n = save.needs;
    for (var k in delta) {
      if (typeof n[k] === 'number') n[k] = clamp(n[k] + delta[k], NEED_FLOOR[k], 100);
    }
    saveData();
    updateExpression();
  }

  /* ---------------- state ---------------- */

  var started = false;
  var currentRoom = 'living';
  var sleeping = false;
  var showerOn = false;
  var showerTimer = null;
  var lampOn = true;
  var nightlampOn = false;
  var lampGlowOn = true;
  var lastInteraction = Date.now();
  var lastPetAt = 0;
  var petStart = null;
  var feedCount = 0;
  var greetedSpoken = false;
  var xyloSeq = 0;
  var blockCombo = 0;
  var blockComboTimer = null;
  var toyCooldown = {};
  var lastSpeechAt = 0;
  var lastPhraseAt = {};
  var baseExpr = 'senang';
  var exprTimer = null;
  var tempExprUntil = 0;
  var loadedExpr = { senang: true };
  var driftTicks = 0;
  var resetArmTimer = null;

  function ensureAudio() { if (Audio.ensure()) started = true; }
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
    var c = centerOf(el);
    var o = { chars: chars, count: count || 9, spread: 100, rise: 50 };
    if (opts) for (var k in opts) o[k] = opts[k];
    spawnParticles(fxLayer, c.x, c.y, o);
  }
  function burstAtPhoebi(chars, count, opts) {
    var c = centerOf(phoebiWrap);
    var o = { chars: chars || ['♥', '★'], count: count || 8, spread: 110, rise: 60 };
    if (opts) for (var k in opts) o[k] = opts[k];
    spawnParticles(fxLayer, c.x, c.y - c.h * 0.15, o);
  }

  function speakPhrase(key, text, cooldownMs, force) {
    var now = Date.now();
    if (cooldownMs && lastPhraseAt[key] && now - lastPhraseAt[key] < cooldownMs) return;
    lastSpeechAt = now;
    lastPhraseAt[key] = now;
    Audio.speak(key, text);
  }

  /* ---------------- Phoebi expressions driven by care ---------------- */

  function setExpression(name) {
    if (!phoebiImg) return;
    /* All expression files ship with the game (and are preloaded at boot),
       so swap faces right away — no waiting on probe images. The onerror
       guard is belt-and-braces: a bad expression name must never leave
       Phoebi invisible (that exact typo once hid her after one tap). */
    loadedExpr[name] = true;
    phoebiImg.onerror = function () {
      phoebiImg.onerror = null;
      if (name !== 'senang') phoebiImg.src = EXPR_DIR + 'senang.png';
    };
    phoebiImg.src = EXPR_DIR + name + '.png';
  }
  function needsExpression() {
    var n = save.needs;
    if (sleeping) return 'ngantuk';
    if (n.energy < 55) return 'ngantuk';
    if (n.hunger < 52) return 'malu';
    if (n.clean < 52) return 'usil';
    if (n.happiness > 88) return 'tertawa';
    return 'senang';
  }
  function tempExpression(name, ms) {
    setExpression(name);
    tempExprUntil = Date.now() + (ms || 1100);
    if (exprTimer) clearTimeout(exprTimer);
    exprTimer = setTimeout(function () { updateExpression(true); }, ms || 1100);
  }
  function updateExpression(force) {
    if (!force && Date.now() < tempExprUntil) return;
    setExpression(needsExpression());
  }

  function preloadExpressions() {
    DATA.EXPRESSIONS.forEach(function (n) {
      if (loadedExpr[n]) return;
      var im = new Image();
      im.onload = function () { loadedExpr[n] = true; };
      im.src = EXPR_DIR + n + '.png';
    });
  }

  /* ---------------- accessories & decor ---------------- */

  function applyAccessories() {
    if (accHead) {
      var hat = save.acc.hat;
      accHead.innerHTML = hat ? (DATA.ACCESSORIES[hat] || '') : '';
      accHead.className = 'acc acc-head' + (hat ? ' acc-' + hat + ' is-on' : '');
    }
    if (accGlasses) {
      accGlasses.innerHTML = save.acc.glasses ? DATA.ACCESSORIES.glasses : '';
      accGlasses.className = 'acc acc-glasses' + (save.acc.glasses ? ' is-on' : '');
    }
    if (accScarf) {
      var on = save.acc.scarf >= 0;
      accScarf.innerHTML = on ? DATA.ACCESSORIES.scarf : '';
      accScarf.className = 'acc acc-scarf' + (on ? ' is-on' : '');
      if (on) accScarf.style.setProperty('--acc', SCARF_COLORS[save.acc.scarf] || SCARF_COLORS[0]);
    }
  }

  function refreshClasses() {
    stage.className = 'stage world-' + currentRoom + (showerOn ? ' shower-on' : '') + (sleeping ? ' is-sleeping' : '');
    var pc = 'screen play-screen world-' + currentRoom;
    if (save.decor.wallpaper !== 'blue') pc += ' wall-' + save.decor.wallpaper;
    if (lampGlowOn) pc += ' lamp-on';
    if (nightlampOn) pc += ' nightlamp-on';
    if (sleeping) pc += ' room-dark';
    playScreen.className = pc;
    playScreen.style.setProperty('--rug', save.decor.rug);
  }

  function applyDecor() {
    refreshClasses();
    decorLayer.innerHTML = decorFor(currentRoom);
  }

  function syncTray() {
    var hat = save.acc.hat;
    Array.prototype.forEach.call(document.querySelectorAll('[data-acc-btn]'), function (b) {
      var id = b.getAttribute('data-acc-btn');
      var active = false;
      if (id === 'glasses') active = save.acc.glasses;
      else if (id === 'scarf') active = save.acc.scarf >= 0;
      else active = hat === id;
      b.classList.toggle('is-active', active);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-wall-btn]'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-wall-btn') === save.decor.wallpaper);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-rug-btn]'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-rug-btn') === save.decor.rug);
    });
    var lb = document.querySelector('[data-lights-btn]');
    if (lb) lb.classList.toggle('is-active', save.decor.lights);
  }

  /* ---------------- Phoebi interactions ---------------- */

  function phoebiJump() { restartAnim(phoebiBody, 'is-jump', 700); }

  function phoebiTapReact(x, y) {
    touch();
    if (sleeping) { setSleeping(false); return; }
    var kind = pick(['jump', 'wave', 'spin', 'love', 'jump', 'wave']);
    var sayHello = !greetedSpoken;
    if (kind === 'jump') { restartAnim(phoebiBody, 'is-jump', 700); if (!sayHello) Audio.playMascotVoice(); }
    else if (kind === 'wave') { restartAnim(phoebiBody, 'is-wave', 850); if (!sayHello) Audio.playMascotVoice(); }
    else if (kind === 'spin') { restartAnim(phoebiBody, 'is-spin', 750); }
    else { restartAnim(phoebiBody, 'is-wiggle', 650); }
    if (kind === 'love') tempExpression('jatuh_cinta', 1200);
    else tempExpression(pick(['tertawa', 'terharu', 'usil', 'terkejut']), 1150);
    bumpNeeds({ happiness: 3 });
    var px = typeof x === 'number' ? x : centerOf(phoebiWrap).x;
    var py = typeof y === 'number' ? y : centerOf(phoebiWrap).y;
    spawnParticles(fxLayer, px, py, { chars: ['♥', '★', '♪'], count: 11, spread: 95, rise: 65 });
    if (currentRoom === 'bath') {
      spawnParticles(fxLayer, px, py, { chars: ['●'], count: 7, spread: 80, color: '#7DD3FC', rise: 30 });
      Audio.playSfx('splash');
    }
    if (sayHello) {
      greetedSpoken = true;
      setTimeout(function () { speakPhrase('halo', DATA.VOICE.halo.text, 0, true); }, 300);
    }
    if (navigator.vibrate) navigator.vibrate(12);
  }

  function petReact(x, y) {
    if (sleeping) return;
    touch();
    lastPetAt = Date.now();
    restartAnim(phoebiBody, 'is-wiggle', 600);
    tempExpression('jatuh_cinta', 900);
    Audio.playSfx('soft');
    if (Math.random() < 0.3) Audio.playMascotVoice();
    spawnParticles(fxLayer, x, y, { chars: ['♥'], count: 4, spread: 45, sizeMin: 13, sizeMax: 20, rise: 55 });
    bumpNeeds({ happiness: 2 });
  }

  if (phoebiWrap) {
    phoebiWrap.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      ensureAudio();
      petStart = { x: e.clientX || 0, y: e.clientY || 0 };
      phoebiTapReact(e.clientX, e.clientY);
    });
    phoebiWrap.addEventListener('pointermove', function (e) {
      if (!petStart) return;
      var dx = (e.clientX || 0) - petStart.x;
      var dy = (e.clientY || 0) - petStart.y;
      if (Math.sqrt(dx * dx + dy * dy) > 34 && Date.now() - lastPetAt > 450) {
        petReact(e.clientX, e.clientY);
      }
    });
    function endPet() { petStart = null; }
    phoebiWrap.addEventListener('pointerup', endPet);
    phoebiWrap.addEventListener('pointercancel', endPet);
  }

  /* ---------------- world builders ---------------- */

  function inst(kind, id, label, cls, style, inner, extra) {
    return '<div class="instrument ' + cls + '" role="button" tabindex="0" aria-label="' + label + '" data-trigger="1" data-trigger-id="' + id + '" data-kind="' + kind + '" ' + (extra || '') + ' style="' + style + '">' + inner + '</div>';
  }
  function art(cls, svg) { return '<div class="art ' + cls + '">' + svg + '</div>'; }

  function buildLiving() {
    var h = '';
    h += inst('lamp', 'living-lamp', 'Lampu', 'lamp-trigger',
      'right:4%;top:15%;width:min(20vmin,125px)', art('sway-a', ART.lamp()), '');
    h += inst('tv', 'living-tv', 'Televisi', 'tv-trigger',
      'left:4%;top:13%;width:min(30vmin,190px)', art('bob-a', ART.tv()), '');
    h += inst('picture', 'living-picture', 'Gambar', 'picture-trigger',
      'left:42%;top:7%;width:min(22vmin,140px)', art('float-a', ART.picture()), '');
    h += inst('plant', 'living-plant', 'Tanaman', 'plant-trigger',
      'right:16%;top:34%;width:min(19vmin,120px)', art('sway-b', ART.plant()), '');
    h += inst('sofa', 'living-sofa', 'Sofa', 'sofa-trigger',
      'left:2%;bottom:calc(var(--dock-h) + var(--safe-b) + 8px);width:min(32vmin,205px)', art('bob-a', ART.sofa()), '');
    h += inst('toybox', 'living-toybox', 'Kotak mainan', 'toybox-trigger',
      'right:3%;bottom:calc(var(--dock-h) + var(--safe-b) + 6px);width:min(27vmin,175px)', art('bob-b', ART.toybox()), '');
    h += inst('rug', 'living-rug', 'Karpet', 'rug-trigger',
      'left:50%;margin-left:-19vmin;bottom:calc(var(--dock-h) + var(--safe-b) + 2px);width:min(38vmin,240px)', '<div class="rug-art"></div>', '');
    return h;
  }

  function buildKitchen() {
    var h = '<div class="kitchen-shelf" aria-hidden="true"></div>';
    var lefts = [3, 19, 35, 51, 67, 83];
    DATA.FOODS.forEach(function (f, i) {
      h += inst('food', 'food-' + f.id, f.label, 'food-trigger',
        'left:' + lefts[i] + '%;top:36%;width:min(15vmin,94px)', art(i % 2 ? 'bob-b' : 'bob-a', DATA.FOODS_ART[f.id]), 'data-food="' + f.id + '" data-sound="' + f.sound + '" data-eaten="0"');
    });
    h += '<div class="counter-front" aria-hidden="true"></div>';
    return h;
  }

  function buildBath() {
    var h = '';
    h += inst('shower', 'bath-shower', 'Shower', 'shower-trigger',
      'left:3%;top:6%;width:min(30vmin,190px)', art('sway-a', ART.shower()), '');
    h += inst('soap', 'bath-soap', 'Sabun', 'soap-trigger',
      'left:9%;top:34%;width:min(17vmin,108px)', art('bob-a', ART.soap()), '');
    h += inst('towel', 'bath-towel', 'Handuk', 'towel-trigger',
      'right:5%;top:22%;width:min(21vmin,135px)', art('sway-b', ART.towel()), '');
    h += inst('duck', 'bath-duck', 'Bebek karet', 'duck-trigger',
      'right:13%;top:47%;width:min(19vmin,122px)', art('bob-b', ART.duck()), '');
    h += '<div class="tub-front" aria-hidden="true">' + ART.tub() + '</div>';
    return h;
  }

  var BOOK_SVG = '<svg viewBox="0 0 200 160" aria-hidden="true"><path d="M100 34 Q64 14 26 30 V124 Q64 108 100 128 Q136 108 174 124 V30 Q136 14 100 34Z" fill="#FF8FAB" stroke="#E14B72" stroke-width="6" stroke-linejoin="round"/><path d="M100 34 V128" stroke="#E14B72" stroke-width="5"/><path d="M44 52h40M44 72h40M116 52h40M116 72h40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/></svg>';

  function buildBedroom() {
    var h = '';
    /* wide bed: both ends stay visible/tappable beside Phoebi */
    h += inst('bed', 'bedroom-bed', 'Tempat tidur', 'bed-trigger',
      'left:50%;margin-left:-47%;bottom:calc(var(--dock-h) + var(--safe-b) + 4px);width:min(94%,560px)', art('bob-a', ART.bed()), '');
    h += inst('nightlamp', 'bedroom-lamp', 'Lampu tidur', 'lamp-trigger nightlamp-trigger',
      'right:5%;top:36%;width:min(18vmin,115px)', art('sway-a', ART.lamp()), '');
    h += inst('book', 'bedroom-book', 'Buku cerita', 'book-trigger',
      'left:6%;top:30%;width:min(24vmin,150px)', art('float-a', BOOK_SVG), '');
    h += inst('teddy', 'bedroom-teddy', 'Boneka beruang', 'teddy-trigger',
      'right:7%;bottom:calc(var(--dock-h) + var(--safe-b) + 11vmin);width:min(17vmin,108px)', art('bob-b', ART.teddy()), '');
    return h;
  }

  function buildPlay() {
    var h = '';
    h += inst('ball', 'play-ball', 'Bola', 'ball-trigger',
      'left:4%;bottom:calc(var(--dock-h) + var(--safe-b) + 16px);width:min(24vmin,152px)', art('bob-a', ART.ball()), '');
    h += inst('balloon', 'play-balloon-1', 'Balon', 'balloon-trigger',
      'left:17%;top:14%;width:min(16vmin,102px)', art('float-a', ART.balloon('#FF6B9D')), 'data-float="0"');
    h += inst('balloon', 'play-balloon-2', 'Balon', 'balloon-trigger',
      'right:9%;top:10%;width:min(14vmin,90px)', art('float-b', ART.balloon('#3FB8CC')), 'data-float="0"');
    /* stacking tower on the left, clear of Phoebi in portrait phones
       (she stands centre-frame and would hide centre-low toys) */
    /* tower grows from the ball's actual height so it stacks cleanly
       at every screen size */
    h += inst('block', 'play-block-1', 'Balok A', 'block-trigger',
      'left:5%;bottom:calc(var(--dock-h) + var(--safe-b) + 22px + min(24vmin,152px));width:min(15vmin,96px)', art('bob-a', ART.block('A', '#FF6B6B')), 'data-idx="0"');
    h += inst('block', 'play-block-2', 'Balok B', 'block-trigger',
      'left:5%;bottom:calc(var(--dock-h) + var(--safe-b) + 18px + min(24vmin,152px) + min(15vmin,96px));width:min(13vmin,84px)', art('bob-b', ART.block('B', '#FFD93D')), 'data-idx="1"');
    h += inst('block', 'play-block-3', 'Balok C', 'block-trigger',
      'left:5%;bottom:calc(var(--dock-h) + var(--safe-b) + 14px + min(24vmin,152px) + min(15vmin,96px) + min(13vmin,84px));width:min(15vmin,96px)', art('bob-a', ART.block('C', '#57C96B')), 'data-idx="2"');
    h += inst('top', 'play-top', 'Gasing', 'top-trigger',
      'left:66%;bottom:calc(var(--dock-h) + var(--safe-b) + 12px);width:min(18vmin,116px)', art('bob-a', ART.top()), '');
    h += inst('xylo', 'play-xylo', 'Xylofon mini', 'xylo-trigger',
      'right:4%;bottom:calc(var(--dock-h) + var(--safe-b) + 54px);width:min(25vmin,162px)', art('sway-a', ART.xyloMini()), '');
    h += inst('teddy', 'play-teddy', 'Boneka beruang', 'teddy-trigger',
      'left:12%;top:44%;width:min(18vmin,116px)', art('bob-b', ART.teddy()), '');
    [[58, 26], [76, 34], [26, 30]].forEach(function (pos, i) {
      h += '<div class="instrument bubble-trigger" role="button" tabindex="0" aria-label="Gelembung" data-trigger="1" data-trigger-id="play-bubble-' + i + '" data-kind="bubble" data-respawn="1" data-idx="' + i + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%;width:min(13vmin,82px)"><span class="bubble-ball"></span></div>';
    });
    return h;
  }

  function buildDress() {
    var h = '';
    h += inst('mirror', 'dress-mirror', 'Cermin', 'mirror-trigger',
      'left:50%;margin-left:-13vmin;top:3%;width:min(26vmin,168px)', '<span class="mirror-inner"></span>', '');
    var accBtns = [
      ['partyhat', 'Topi'], ['crown', 'Mahkota'], ['bow', 'Pita'],
      ['flowerclip', 'Bunga'], ['glasses', 'Kacamata'], ['scarf', 'Syal']
    ];
    var tray = '<div class="dress-trays" aria-label="Pilihan gaya dan dekorasi">' +
      '<div class="tray-row tray-acc">';
    accBtns.forEach(function (a) {
      tray += '<button type="button" class="acc-btn" data-acc-btn="' + a[0] + '" aria-label="' + a[1] + '">' + DATA.ACCESSORIES[a[0]] + '</button>';
    });
    tray += '</div><div class="tray-row tray-decor">' +
      '<button type="button" class="swatch" data-wall-btn="blue" style="background:linear-gradient(180deg,#BAE6FD,#E0F2FE)" aria-label="Dinding biru"></button>' +
      '<button type="button" class="swatch" data-wall-btn="peach" style="background:linear-gradient(180deg,#FBCFE8,#FFF1F7)" aria-label="Dinding merah muda"></button>' +
      '<button type="button" class="swatch" data-wall-btn="mint" style="background:linear-gradient(180deg,#BBF7D0,#ECFDF5)" aria-label="Dinding mint"></button>' +
      '<span class="tray-sep" aria-hidden="true"></span>' +
      '<button type="button" class="swatch rug-swatch" data-rug-btn="#FBCFE8" style="background:#FBCFE8" aria-label="Karpet merah muda"></button>' +
      '<button type="button" class="swatch rug-swatch" data-rug-btn="#BAE6FD" style="background:#BAE6FD" aria-label="Karpet biru"></button>' +
      '<button type="button" class="swatch rug-swatch" data-rug-btn="#FDE68A" style="background:#FDE68A" aria-label="Karpet kuning"></button>' +
      '<span class="tray-sep" aria-hidden="true"></span>' +
      '<button type="button" class="lights-btn" data-lights-btn aria-label="Lampu hias">💡</button>' +
      '</div></div>';
    h += tray;
    return h;
  }

  var BUILDERS = { living: buildLiving, kitchen: buildKitchen, bath: buildBath, bedroom: buildBedroom, play: buildPlay, dress: buildDress };

  function stringLightsHTML() {
    var h = '<div class="string-lights" aria-hidden="true">';
    for (var i = 0; i < 9; i++) {
      h += '<span style="left:' + (4 + i * 11.5) + '%;animation-delay:' + (i * 0.28).toFixed(2) + 's"></span>';
    }
    return h + '</div>';
  }

  function decorFor(room) {
    var h = '<div class="room-floor" aria-hidden="true"></div>';
    if (room === 'living' || room === 'dress') {
      h += '<div class="room-window" aria-hidden="true"><span class="rw-sun"></span><span class="rw-cloud c1"></span><span class="rw-cloud c2"></span></div>';
      h += '<div class="lamp-glow" aria-hidden="true"></div>';
      if (save.decor.lights) h += stringLightsHTML();
    }
    if (room === 'kitchen') {
      h += '<div class="shelf-jars" aria-hidden="true"><span class="jar j1"></span><span class="jar j2"></span><span class="jar j3"></span><span class="jar j4"></span></div>';
      h += '<div class="shelf-board" aria-hidden="true"></div>';
    }
    if (room === 'bath') {
      h += '<div class="bath-window" aria-hidden="true"><span class="bw-cloud"></span></div>';
    }
    if (room === 'bedroom') {
      h += '<div class="bedroom-window" aria-hidden="true"><span class="bd-moon"></span></div>';
      for (var i = 0; i < 18; i++) {
        var sz = 4 + (i % 3) * 2;
        h += '<span class="sky-star" style="left:' + ((i * 43) % 95 + 1) + '%;top:' + ((i * 31) % 40 + 4) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + ((i % 7) * 0.6).toFixed(1) + 's"></span>';
      }
    }
    if (room === 'play') {
      h += '<div class="play-mat" aria-hidden="true"></div>';
      var flags = '';
      for (var f = 0; f < 9; f++) flags += '<span class="bunting-flag bf' + (f % 4) + '" style="left:' + (4 + f * 11) + '%;animation-delay:' + (f * 0.22).toFixed(2) + 's"></span>';
      h += '<div class="bunting" aria-hidden="true">' + flags + '</div>';
    }
    if (room === 'dress') {
      h += '<div class="dress-rug" aria-hidden="true"></div>';
    }
    return h;
  }

  /* ---------------- room actions ---------------- */

  function toyBump(kind, delta) {
    var now = Date.now();
    if (toyCooldown[kind] && now - toyCooldown[kind] < 1000) return;
    toyCooldown[kind] = now;
    bumpNeeds(delta || { happiness: 5 });
  }

  function phoebeEat(foodId, sound) {
    restartAnim(phoebiBody, 'is-eating', 750);
    tempExpression(foodId === 'milk' ? 'terharu' : 'tertawa', 1350);
    Audio.playSfx(sound === 'gulp' ? 'gulp' : 'chew');
    bumpNeeds({ hunger: 22, happiness: 4 });
    feedCount++;
    if (feedCount % 3 === 1) Audio.playMascotVoice();
    var c = centerOf(phoebiWrap);
    spawnParticles(fxLayer, c.x, c.y - c.h * 0.32, { chars: ['♥', '✿', '♪'], count: 10, spread: 85, rise: 55 });
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function feedFood(el) {
    if (el.getAttribute('data-eaten') === '1') return;
    el.setAttribute('data-eaten', '1');
    var foodId = el.getAttribute('data-food');
    var sound = el.getAttribute('data-sound');
    var r = el.getBoundingClientRect();
    var pr = phoebiWrap.getBoundingClientRect();
    var dx = (pr.left + pr.width / 2) - (r.left + r.width / 2);
    var dy = (pr.top + pr.height * 0.48) - (r.top + r.height / 2);
    var ate = false;
    function finishEat() {
      if (ate) return;
      ate = true;
      el.style.visibility = 'hidden';
      phoebeEat(foodId, sound);
      setTimeout(function () {
        el.style.visibility = '';
        el.setAttribute('data-eaten', '0');
        restartAnim(el, 'is-hit', 550);
      }, 1150);
    }
    var anim = null;
    try {
      anim = el.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) scale(.22)', opacity: .95 }
      ], { duration: 430, easing: 'cubic-bezier(.3,.7,.4,1)' });
      if (anim) anim.onfinish = finishEat;
    } catch (e) {}
    setTimeout(finishEat, 490);
  }

  function spawnBubbles(count) {
    var slots = [[25, 43], [37, 50], [52, 41], [65, 48], [44, 34], [71, 51]];
    for (var i = 0; i < count; i++) {
      var pos = slots[(Math.random() * slots.length) | 0];
      var el = document.createElement('div');
      el.className = 'instrument bubble-trigger bath-bubble';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'Gelembung');
      el.setAttribute('data-trigger', '1');
      el.setAttribute('data-trigger-id', 'bath-bubble-' + Date.now() + '-' + i);
      el.setAttribute('data-kind', 'bubble');
      el.setAttribute('data-respawn', '0');
      el.style.left = (pos[0] + (Math.random() * 6 - 3)) + '%';
      el.style.top = (pos[1] + (Math.random() * 6 - 3)) + '%';
      el.style.width = (48 + Math.random() * 26) + 'px';
      el.innerHTML = '<span class="bubble-ball"></span>';
      playLayer.appendChild(el);
      (function (node) { setTimeout(function () { if (node.parentNode) node.remove(); }, 15000); })(el);
    }
  }

  function popBubble(el) {
    if (el.getAttribute('data-popped') === '1') return;
    el.setAttribute('data-popped', '1');
    Audio.playSfx('bubblePop');
    burstAtElement(el, ['●'], 6, { color: '#BAE6FD', count: 6, spread: 55, rise: 35 });
    if (currentRoom === 'bath') bumpNeeds({ clean: 2, happiness: 1 });
    else toyBump('bubble', { happiness: 3 });
    var respawn = el.getAttribute('data-respawn') === '1';
    var removed = false;
    function gone() {
      if (removed) return;
      removed = true;
      if (respawn) {
        el.style.visibility = 'hidden';
        setTimeout(function () {
          el.style.visibility = '';
          el.setAttribute('data-popped', '0');
          restartAnim(el, 'is-hit', 550);
        }, 1200);
      } else if (el.parentNode) {
        el.remove();
      }
    }
    try {
      var anim = el.animate([
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.55)', opacity: 0 }
      ], { duration: 180, easing: 'ease-out' });
      if (anim) anim.onfinish = gone;
    } catch (e) {}
    setTimeout(gone, 230);
  }

  function setShower(on) {
    showerOn = on;
    refreshClasses();
    Audio.setShower(on);
    if (on) {
      bumpNeeds({ clean: 8, happiness: 2 });
      if (showerTimer) clearTimeout(showerTimer);
      showerTimer = setTimeout(function () { setShower(false); }, 6000);
    }
  }

  function spawnZzz() {
    var c = centerOf(phoebiWrap);
    spawnParticles(fxLayer, c.x + c.w * 0.18, c.y - c.h * 0.38, { chars: ['z'], count: 3, color: '#BFDBFE', sizeMin: 16, sizeMax: 24, spread: 30, rise: 85 });
  }

  function setSleeping(on, silent) {
    sleeping = on;
    refreshClasses();
    if (on) {
      tempExprUntil = Date.now() + 999999;
      setExpression('ngantuk');
      Audio.playSfx('yawn');
      spawnZzz();
    } else {
      tempExprUntil = 0;
      if (exprTimer) clearTimeout(exprTimer);
      restartAnim(phoebiBody, 'is-jump', 700);
      tempExpression('tertawa', 1200);
      if (!silent) Audio.playSfx('stretch');
      bumpNeeds({ happiness: 2 });
    }
  }

  function triggerEl(el, source, x, y) {
    if (!el) return false;
    ensureAudio();
    touch();
    var kind = el.getAttribute('data-kind');
    var evX = typeof x === 'number' ? x : centerOf(el).x;

    if (kind === 'lamp') {
      if (currentRoom === 'bedroom') {
        nightlampOn = !nightlampOn;
        refreshClasses();
        restartAnim(el, 'is-hit', 700);
        Audio.playSfx(nightlampOn ? 'twinkle' : 'pop');
        burstAtElement(el, ['✦', '★'], 7, { color: '#FDE68A' });
      } else {
        lampGlowOn = !lampGlowOn;
        refreshClasses();
        restartAnim(el, 'is-hit', 700);
        Audio.playSfx(lampGlowOn ? 'sparkle' : 'pop');
        burstAtElement(el, ['✦', '★'], 7, { color: '#FDE68A' });
      }
      toyBump('lamp', { happiness: 2 });
    } else if (kind === 'tv') {
      restartAnim(el, 'is-playing', 1600);
      Audio.playSfx('twinkle');
      burstAtElement(el, ['♪', '★'], 8);
      tempExpression('terkejut', 1000);
      toyBump('tv', { happiness: 3 });
    } else if (kind === 'picture') {
      restartAnim(el, 'is-hit', 800);
      Audio.playSfx('pop');
      burstAtElement(el, ['★', '♪'], 6);
      toyBump('picture', { happiness: 2 });
    } else if (kind === 'plant') {
      restartAnim(el, 'is-swaying', 1400);
      Audio.playSfx('rustle');
      toyBump('plant', { happiness: 2 });
    } else if (kind === 'sofa') {
      restartAnim(el, 'is-hit', 700);
      Audio.playSfx('boing');
      phoebiJump();
      tempExpression('tertawa', 1000);
      toyBump('sofa', { happiness: 3 });
    } else if (kind === 'toybox') {
      restartAnim(el, 'is-hit', 750);
      Audio.playSfx('boing');
      var bc = centerOf(el);
      var pop = document.createElement('span');
      pop.className = 'toy-pop';
      var lr = fxLayer.getBoundingClientRect();
      pop.style.left = (bc.x - lr.left) + 'px';
      pop.style.top = (bc.y - lr.top - 30) + 'px';
      fxLayer.appendChild(pop);
      try {
        var anim = pop.animate([
          { transform: 'translate(-50%,0) scale(.6)', opacity: 1 },
          { transform: 'translate(-30%,-96px) rotate(140deg) scale(1)', opacity: 1 },
          { transform: 'translate(-50%,0) scale(.7)', opacity: 0 }
        ], { duration: 850, easing: 'cubic-bezier(.3,.6,.4,1)' });
        anim.onfinish = function () { pop.remove(); };
      } catch (e) {}
      setTimeout(function () { if (pop.parentNode) pop.remove(); }, 1200);
      toyBump('toybox', { happiness: 4 });
    } else if (kind === 'rug') {
      restartAnim(el, 'is-hit', 650);
      Audio.playSfx('soft');
      phoebiJump();
      toyBump('rug', { happiness: 2 });
    } else if (kind === 'food') {
      feedFood(el);
    } else if (kind === 'shower') {
      restartAnim(el, 'is-hit', 700);
      setShower(!showerOn);
      if (showerOn) Audio.playSfx('splash');
      tempExpression('tertawa', 1100);
    } else if (kind === 'soap') {
      restartAnim(el, 'is-hit', 750);
      Audio.playSfx('splash');
      spawnBubbles(5);
      bumpNeeds({ clean: 10, happiness: 3 });
      tempExpression('tertawa', 1200);
      burstAtElement(el, ['●', '★'], 8, { color: '#BAE6FD' });
    } else if (kind === 'duck') {
      restartAnim(el, 'is-hit', 750);
      Audio.playSfx('squeak');
      bumpNeeds({ clean: 3, happiness: 4 });
      tempExpression('tertawa', 1100);
      burstAtElement(el, ['●', '♪'], 7, { color: '#7DD3FC' });
    } else if (kind === 'towel') {
      restartAnim(el, 'is-hit', 750);
      restartAnim(phoebiBody, 'is-drying', 1050);
      Audio.playSfx('rustle');
      bumpNeeds({ clean: 12, happiness: 3 });
      tempExpression('terharu', 1300);
      burstAtPhoebi(['✦', '★'], 9, { color: '#FDE68A' });
      speakPhrase('segar', DATA.TEXT.segar, 6000);
    } else if (kind === 'bubble') {
      popBubble(el);
    } else if (kind === 'bed') {
      restartAnim(el, 'is-hit', 700);
      setSleeping(!sleeping);
      if (sleeping) { /* just fell asleep */ }
    } else if (kind === 'book') {
      restartAnim(el, 'is-hit', 850);
      Audio.playSfx('soft');
      burstAtElement(el, ['★', '✿'], 7);
      speakPhrase('mimpi', DATA.TEXT.mimpi, 7000);
      toyBump('book', { happiness: 2 });
    } else if (kind === 'teddy') {
      restartAnim(el, 'is-hit', 850);
      Audio.playSfx('soft');
      tempExpression('jatuh_cinta', 1100);
      burstAtElement(el, ['♥', '★'], 8);
      toyBump('teddy', { happiness: 5 });
    } else if (kind === 'mirror') {
      restartAnim(el, 'is-hit', 900);
      Audio.playSfx('sparkle');
      tempExpression('jatuh_cinta', 1300);
      burstAtElement(el, ['✦', '★', '♥'], 11, { color: '#FBCFE8' });
      speakPhrase('cantik', DATA.TEXT.cantik, 6000);
      bumpNeeds({ happiness: 3 });
    } else if (kind === 'ball') {
      restartAnim(el, 'is-bouncing', 950);
      Audio.playSfx('boing');
      toyBump('ball', { happiness: 6 });
      tempExpression('tertawa', 1000);
    } else if (kind === 'balloon') {
      var up = el.getAttribute('data-float') === '1';
      el.setAttribute('data-float', up ? '0' : '1');
      el.style.transform = up ? '' : 'translateY(-30px)';
      restartAnim(el, 'is-hit', 650);
      Audio.playSfx('squeak');
      toyBump('balloon', { happiness: 4 });
    } else if (kind === 'block') {
      restartAnim(el, 'is-hit', 750);
      Audio.playBlockClick(blockCombo);
      blockCombo++;
      if (blockComboTimer) clearTimeout(blockComboTimer);
      blockComboTimer = setTimeout(function () { blockCombo = 0; }, 2500);
      toyBump('block', { happiness: 4 });
    } else if (kind === 'top') {
      restartAnim(el, 'is-spinning', 1450);
      Audio.playSfx('whir');
      toyBump('top', { happiness: 4 });
      setTimeout(function () { tempExpression('pusing', 900); }, 1250);
    } else if (kind === 'xylo') {
      restartAnim(el, 'is-hit', 650);
      var scale = [523.25, 587.33, 659.25, 783.99, 880.0];
      Audio.playBell(scale[xyloSeq % scale.length]);
      xyloSeq++;
      toyBump('xylo', { happiness: 4 });
    } else {
      burstAtElement(el, ['♪', '★'], 7);
      toyBump('misc', { happiness: 3 });
    }
    return true;
  }

  /* ---------------- tap & swipe engine ---------------- */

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
    var chars = currentRoom === 'bath' ? ['●', '♪'] : (currentRoom === 'bedroom' ? ['✦', '★'] : ['♪', '✿', '★']);
    spawnParticles(fxLayer, e.clientX, e.clientY, { chars: chars, count: 1, spread: 16, sizeMin: 13, sizeMax: 20, rise: 55, color: currentRoom === 'bath' ? '#7DD3FC' : undefined });
  }

  var activePointers = {};
  playLayer.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('.dress-trays')) return;
    var el = triggerTarget(e);
    activePointers[e.pointerId] = { el: el, at: Date.now() };
    if (el) {
      e.preventDefault();
      triggerEl(el, 'tap', e.clientX, e.clientY);
    } else {
      spawnTrail(e);
    }
  });

  playLayer.addEventListener('pointermove', function (e) {
    var st = activePointers[e.pointerId];
    if (!st) return;
    var now = Date.now();
    var el = triggerTarget(e);
    if (el && el !== st.el) {
      st.el = el;
      triggerEl(el, 'swipe', e.clientX, e.clientY);
    }
    /* gentle petting when a swipe passes over Phoebi herself */
    var pr = phoebiWrap.getBoundingClientRect();
    if (e.clientX >= pr.left && e.clientX <= pr.right && e.clientY >= pr.top && e.clientY <= pr.bottom && now - lastPetAt > 500) {
      petReact(e.clientX, e.clientY);
    }
    if (now - lastInteraction > 0) { /* trail below throttles itself */ }
    if (!st.lastTrail || now - st.lastTrail > 70) {
      st.lastTrail = now;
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

  /* ---------------- dress-up tray actions ---------------- */

  function trayPop() {
    Audio.playSfx('pop');
    burstAtPhoebi(['✦', '★', '♥'], 10, { spread: 120 });
  }

  playLayer.addEventListener('click', function (e) {
    var accBtn = e.target.closest ? e.target.closest('[data-acc-btn]') : null;
    var wallBtn = e.target.closest ? e.target.closest('[data-wall-btn]') : null;
    var rugBtn = e.target.closest ? e.target.closest('[data-rug-btn]') : null;
    var lightsBtn = e.target.closest ? e.target.closest('[data-lights-btn]') : null;
    ensureAudio();
    touch();
    if (accBtn) {
      var id = accBtn.getAttribute('data-acc-btn');
      if (id === 'glasses') {
        save.acc.glasses = !save.acc.glasses;
      } else if (id === 'scarf') {
        save.acc.scarf = save.acc.scarf >= 4 ? -1 : save.acc.scarf + 1;
      } else {
        save.acc.hat = save.acc.hat === id ? null : id;
      }
      saveData();
      applyAccessories();
      syncTray();
      trayPop();
      tempExpression('bingung', 900);
      bumpNeeds({ happiness: 2 });
      return;
    }
    if (wallBtn) {
      save.decor.wallpaper = wallBtn.getAttribute('data-wall-btn');
      saveData();
      applyDecor();
      syncTray();
      trayPop();
      return;
    }
    if (rugBtn) {
      save.decor.rug = rugBtn.getAttribute('data-rug-btn');
      saveData();
      applyDecor();
      syncTray();
      trayPop();
      return;
    }
    if (lightsBtn) {
      save.decor.lights = !save.decor.lights;
      saveData();
      applyDecor();
      syncTray();
      Audio.playSfx(save.decor.lights ? 'sparkle' : 'pop');
      return;
    }
  });

  /* ---------------- navigation ---------------- */

  function roomById(id) {
    var found = null;
    DATA.ROOMS.forEach(function (r) { if (r.id === id) found = r; });
    return found;
  }

  function openRoom(id, instant) {
    if (!BUILDERS[id]) id = 'living';
    /* no ensureAudio here: at boot (instant) there is no gesture yet;
       dock clicks and the document pointerdown handler call ensureAudio */
    touch();
    if (sleeping && id !== 'bedroom') setSleeping(false, true);
    function swap() {
      currentRoom = id;
      refreshClasses();
      decorLayer.innerHTML = decorFor(id);
      playLayer.innerHTML = BUILDERS[id]();
      if (id === 'dress') syncTray();
      activePointers = {};
      dockBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-world') === id); });
      Audio.setScene(roomById(id) ? roomById(id).scene : id);
      updateExpression(true);
      veil.classList.remove('is-on');
      Audio.playSfx('sparkle');
      var room = roomById(id);
      if (room && room.enter) {
        setTimeout(function () { speakPhrase(room.enter.key, room.enter.text, 9000); }, 300);
      }
      if (id === 'bedroom' && save.needs.energy < 60) {
        setTimeout(function () { Audio.playSfx('yawn'); tempExpression('ngantuk', 1400); }, 600);
      }
    }
    if (instant) { swap(); return; }
    veil.classList.add('is-on');
    setTimeout(swap, 200);
  }

  dockBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-world');
      if (id === currentRoom) {
        ensureAudio();
        Audio.playSfx('sparkle');
        burstAtPhoebi(['♪', '★'], 8);
      } else { ensureAudio(); openRoom(id); }
    });
  });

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
    var mb = $('muteBtn');
    if (mb) {
      mb.textContent = s.muted ? 'Unmute all sound' : 'Mute all sound';
      mb.classList.toggle('is-muted', s.muted);
    }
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
    el.addEventListener('input', function () { Audio.setVolume(channel, parseFloat(el.value) / 100); });
  }
  bindSlider('masterVol', 'master');
  bindSlider('musicVol', 'music');
  bindSlider('sfxVol', 'sfx');
  bindSlider('voiceVol', 'voice');

  function bindToggle(id, get, set) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('click', function () { set(!get()); syncParentUI(); });
  }
  bindToggle('musicToggle', function () { return Audio.settings.music; }, function (on) { Audio.setMusicEnabled(on); });
  bindToggle('sfxToggle', function () { return Audio.settings.sfx; }, function (on) { Audio.setSfxEnabled(on); });
  bindToggle('voiceToggle', function () { return Audio.settings.voice; }, function (on) { Audio.setVoiceEnabled(on); });

  var muteBtn = $('muteBtn');
  if (muteBtn) muteBtn.addEventListener('click', function () {
    Audio.setMuted(!Audio.settings.muted);
    syncParentUI();
  });

  var resetBtn = $('resetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (!resetBtn.classList.contains('is-armed')) {
      resetBtn.classList.add('is-armed');
      resetBtn.dataset.label = resetBtn.textContent;
      resetBtn.textContent = 'Tap again to reset Phoebi’s home';
      if (resetArmTimer) clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(function () {
        resetBtn.classList.remove('is-armed');
        resetBtn.textContent = resetBtn.dataset.label || 'Reset game progress';
      }, 3000);
      return;
    }
    resetBtn.classList.remove('is-armed');
    resetBtn.textContent = resetBtn.dataset.label || 'Reset game progress';
    save = defaultSave();
    saveData();
    if (sleeping) setSleeping(false, true);
    applyAccessories();
    applyDecor();
    syncTray();
    feedCount = 0;
    Audio.playSfx('sparkle');
    burstAtPhoebi(['✦', '★', '♥'], 12);
    tempExpression('tertawa', 1200);
  });

  var parentClose = $('parentClose');
  if (parentClose) parentClose.addEventListener('click', closeParent);
  if (parentPanel) parentPanel.addEventListener('pointerdown', function (e) { if (e.target === parentPanel) closeParent(); });
  var menuBtn = $('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () { closeParent(); openRoom('living'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && parentPanel && !parentPanel.hidden) closeParent();
  });

  /* ---------------- idle life & gentle care drift ---------------- */

  setInterval(function () {
    if (document.hidden) return;
    restartAnim(phoebiBody, 'is-blink', 200);
  }, 3800);

  var lookToggle = false;
  setInterval(function () {
    if (document.hidden || !started) return;
    if (sleeping) return;
    lookToggle = !lookToggle;
    if (lookToggle) {
      restartAnim(phoebiBody, Math.random() < 0.5 ? 'is-look-l' : 'is-look-r', 950);
    } else {
      var n = save.needs;
      if (n.energy < 55 && Math.random() < 0.5) {
        tempExpression('ngantuk', 1500);
        Audio.playSfx('yawn');
      } else if (Math.random() < 0.5) {
        restartAnim(phoebiBody, 'is-wave', 850);
      }
      updateExpression();
    }
  }, 5200);

  setInterval(function () {
    driftTicks++;
    if (sleeping) {
      bumpNeeds({ energy: 3, happiness: 1 });
    }
    if (driftTicks % 40 === 0) {
      bumpNeeds({ hunger: -1, clean: -1, energy: sleeping ? 0 : -1 });
    }
    if (driftTicks % 80 === 0) {
      bumpNeeds({ happiness: -1 });
    }
  }, 1500);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) saveData();
  });

  /* ---------------- boot ---------------- */

  function injectIcons() {
    dockBtns.forEach(function (b) {
      var slot = b.querySelector('.dock-icon-slot');
      if (slot) slot.innerHTML = DATA.ICONS[b.getAttribute('data-world')] || '';
    });
  }
  injectIcons();
  applyAccessories();
  openRoom('living', true);
  setExpression(needsExpression());
  setTimeout(preloadExpressions, 900);

  document.addEventListener('pointerdown', function () {
    ensureAudio();
    touch();
  }, { passive: true });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
})();
