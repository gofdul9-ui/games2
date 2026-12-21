/* ============================================================
   Little Weather Wonder – data & artwork
   Five weather worlds (Cerah, Hujan, Angin, Pelangi, Malam),
   Indonesian narration bank, and every illustration as inline
   SVG (crisp at any size, no image downloads). Goo Goo Gaga's
   mascot artwork is reused from ../gugu-gaga/assets/mascot/.
   ============================================================ */
(function () {
  'use strict';

  /* Recorded clips live in assets/voice/<key>.mp3 (see VOICE).
     Anything not listed there uses id-ID TTS fallback text. */
  var VOICE = {
    matahari: { file: 'assets/voice/matahari.mp3', text: 'Matahari!' },
    hujan:    { file: 'assets/voice/hujan.mp3',    text: 'Hujan turun!' },
    titik:    { file: 'assets/voice/titik.mp3',    text: 'Titik, titik, titik!' },
    angin:    { file: 'assets/voice/angin.mp3',    text: 'Angin bertiup!' },
    pelangi:  { file: 'assets/voice/pelangi.mp3',  text: 'Pelangi!' },
    merah:    { file: 'assets/voice/merah.mp3',    text: 'Merah!' },
    kuning:   { file: 'assets/voice/kuning.mp3',   text: 'Kuning!' },
    biru:     { file: 'assets/voice/biru.mp3',     text: 'Biru!' },
    bulan:    { file: 'assets/voice/bulan.mp3',    text: 'Bulan bersinar!' },
    bintang:  { file: 'assets/voice/bintang.mp3',  text: 'Bintang berkelap-kelip!' }
  };

  var TEXT = {
    terang: 'Terang sekali!',
    daun:   'Daun bergerak!',
    awan:   'Awan!',
    bunga:  'Bunga!',
    burung: 'Burung!',
    indah:  'Indah sekali!',
    malam:  'Malam hari!',
    hijau:  'Hijau!',
    jingga: 'Jingga!',
    ungu:   'Ungu!',
    halo:   'Halo! Ayo bermain cuaca!',
    pelangiLagi: 'Pelangi!',
    kunang: 'Kunang-kunang!'
  };

  var WORLDS = [
    { id: 'sunny',   label: 'Cerah',   scene: 'sunny',   enter: { key: 'matahari', text: 'Matahari!' } },
    { id: 'rainy',   label: 'Hujan',   scene: 'rainy',   enter: { key: 'hujan',    text: 'Hujan turun!' } },
    { id: 'windy',   label: 'Angin',   scene: 'windy',   enter: { key: 'angin',    text: 'Angin bertiup!' } },
    { id: 'rainbow', label: 'Pelangi', scene: 'rainbow', enter: { key: 'pelangi',  text: 'Pelangi!' } },
    { id: 'night',   label: 'Malam',   scene: 'night',   enter: { key: 'bulan',    text: 'Bulan bersinar!' } }
  ];

  var CLOUD_COLORS = ['#FFFFFF', '#FFE3F1', '#D6F0FF', '#FFF3C4', '#DCFCE7', '#EDE9FE'];
  var FLOWER_COLORS = ['#FF8FAB', '#B388FF', '#5BC8E8', '#FFB35C', '#7ED491', '#FF6B9D'];
  var RAINBOW_BANDS = [
    { color: '#E8503A', phrase: 'merah',  text: 'Merah!' },
    { color: '#FF9F43', phrase: 'jingga', text: 'Jingga!' },
    { color: '#FFD93D', phrase: 'kuning', text: 'Kuning!' },
    { color: '#57C96B', phrase: 'hijau',  text: 'Hijau!' },
    { color: '#3FA7F5', phrase: 'biru',   text: 'Biru!' },
    { color: '#9B7BFF', phrase: 'ungu',   text: 'Ungu!' }
  ];

  var ICONS = {
    sunny: '<svg viewBox="0 0 48 48" class="wx-icon"><g stroke="#F4A900" stroke-width="3" stroke-linecap="round"><line x1="24" y1="4" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="44"/><line x1="4" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="44" y2="24"/><line x1="10" y1="10" x2="13.5" y2="13.5"/><line x1="34.5" y1="34.5" x2="38" y2="38"/><line x1="38" y1="10" x2="34.5" y2="13.5"/><line x1="13.5" y1="34.5" x2="10" y2="38"/></g><circle cx="24" cy="24" r="10" fill="#FFD93D" stroke="#F4A900" stroke-width="2.4"/><path d="M19 23q2.4-2.4 4.8 0M24.2 23q2.4-2.4 4.8 0M20 27q4 3.4 8 0" fill="none" stroke="#7C4A12" stroke-width="1.8" stroke-linecap="round"/></svg>',
    rainy: '<svg viewBox="0 0 48 48" class="wx-icon"><path d="M14 28a8 8 0 1 1 2.2-15.4A10 10 0 0 1 35 16a7.5 7.5 0 0 1-1 12Z" fill="#fff" stroke="#5B8DB8" stroke-width="2.2" stroke-linejoin="round"/><g stroke="#3FA7F5" stroke-width="2.6" stroke-linecap="round"><line x1="16" y1="33" x2="14" y2="39"/><line x1="24" y1="34" x2="22" y2="40"/><line x1="32" y1="33" x2="30" y2="39"/></g><path d="M19 20q1.6-1.6 3.2 0M26 20q1.6-1.6 3.2 0" fill="none" stroke="#43506B" stroke-width="1.8" stroke-linecap="round"/></svg>',
    windy: '<svg viewBox="0 0 48 48" class="wx-icon"><g fill="none" stroke="#0284C7" stroke-width="3" stroke-linecap="round"><path d="M6 17h20a5 5 0 1 0-5-5"/><path d="M4 26h30a5 5 0 1 1-5 5"/><path d="M8 35h14"/></g><path d="M36 8q7 6 0 13q-6-6 0-13Z" fill="#57C96B" stroke="#3DA35D" stroke-width="1.6"/></svg>',
    rainbow: '<svg viewBox="0 0 48 48" class="wx-icon"><g fill="none" stroke-linecap="round"><path d="M7 36a17 17 0 0 1 34 0" stroke="#E8503A" stroke-width="4"/><path d="M13 36a11 11 0 0 1 22 0" stroke="#FFD93D" stroke-width="4"/><path d="M19 36a5 5 0 0 1 10 0" stroke="#3FA7F5" stroke-width="4"/></g><g fill="#fff" stroke="#B9C9DA" stroke-width="1.6"><circle cx="9" cy="36" r="5"/><circle cx="39" cy="36" r="5"/></g></svg>',
    night: '<svg viewBox="0 0 48 48" class="wx-icon"><path d="M30 6a17 17 0 1 0 12 26A19 19 0 0 1 30 6Z" fill="#FFE98A" stroke="#F4A900" stroke-width="2.2" stroke-linejoin="round"/><path d="M33 30q2-2.4 4.4-.6M29 33q3 3 6.5.6" fill="none" stroke="#7C4A12" stroke-width="1.8" stroke-linecap="round"/><path d="M14 10l1.6 3.8L20 15l-4.4 1.2L14 20l-1.6-3.8L8 15l4.4-1.2Z" fill="#FFD93D"/></svg>'
  };

  /* ---------- faces shared by sun / moon / cloud ---------- */

  function face(name, cx, cy, s) {
    s = s || 1;
    var ink = '#7C4A12';
    function t(x, y) { return 'translate(' + (cx + (x - 100) * s) + ' ' + (cy + (y - 100) * s) + ') scale(' + s + ')'; }
    if (name === 'happy') {
      return '<g transform="' + t(cx, cy) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round">' +
        '<path d="M70 96q10-10 20 0M110 96q10-10 20 0"/><path d="M82 114q18 15 36 0"/></g>' +
        '<circle cx="' + (cx - 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".85"/>' +
        '<circle cx="' + (cx + 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".85"/>';
    }
    if (name === 'laugh') {
      return '<g transform="' + t(cx, cy) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round">' +
        '<path d="M70 98q10-11 20 0M110 98q10-11 20 0"/></g>' +
        '<g transform="' + t(cx, cy) + '"><path d="M82 112q18 22 36 0q-18 7-36 0Z" fill="#7C2D12"/>' +
        '<ellipse cx="100" cy="121" rx="9" ry="4" fill="#FF8FAB"/></g>' +
        '<circle cx="' + (cx - 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".9"/>' +
        '<circle cx="' + (cx + 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".9"/>';
    }
    if (name === 'surprised') {
      return '<g transform="' + t(cx, cy) + '"><circle cx="80" cy="96" r="5" fill="' + ink + '"/>' +
        '<circle cx="120" cy="96" r="5" fill="' + ink + '"/><circle cx="100" cy="120" r="7" fill="#7C2D12"/></g>' +
        '<circle cx="' + (cx - 34 * s) + '" cy="' + (cy + 14 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".8"/>' +
        '<circle cx="' + (cx + 34 * s) + '" cy="' + (cy + 14 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".8"/>';
    }
    /* sleepy */
    return '<g transform="' + t(cx, cy) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round">' +
      '<path d="M70 94q10 9 20 0M110 94q10 9 20 0"/><path d="M88 116q12 9 24 0"/></g>' +
      '<circle cx="' + (cx - 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".8"/>' +
      '<circle cx="' + (cx + 34 * s) + '" cy="' + (cy + 12 * s) + '" r="' + (7 * s) + '" fill="#FFB3C7" opacity=".8"/>';
  }

  function sunSVG() {
    var rays = '';
    for (var i = 0; i < 12; i++) {
      rays += '<path d="M100 6 L112 40 L88 40 Z" fill="#FFD93D" stroke="#F4A900" stroke-width="3" stroke-linejoin="round" transform="rotate(' + (i * 30) + ' 100 100)"/>';
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><g class="sun-rays">' + rays + '</g>' +
      '<circle cx="100" cy="100" r="58" fill="#FFD93D" stroke="#F4A900" stroke-width="5"/>' +
      '<circle cx="100" cy="100" r="58" fill="url(#sunGlow)" opacity="0"/>' +
      '<g class="face face-happy">' + face('happy', 100, 100, 1) + '</g>' +
      '<g class="face face-laugh">' + face('laugh', 100, 100, 1) + '</g>' +
      '<g class="face face-surprised">' + face('surprised', 100, 100, 1) + '</g></svg>';
  }

  function moonSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="76" fill="#FFE98A" stroke="#F4A900" stroke-width="5"/>' +
      '<circle cx="62" cy="70" r="10" fill="#FACC15" opacity=".55"/><circle cx="140" cy="128" r="13" fill="#FACC15" opacity=".45"/>' +
      '<circle cx="128" cy="62" r="7" fill="#FACC15" opacity=".5"/>' +
      '<path d="M52 44q48-30 96 0l-6 18q-42-22-84 0Z" fill="#7DD3FC" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="150" cy="40" r="10" fill="#fff" stroke="#BAE6FD" stroke-width="3"/>' +
      '<g class="face face-sleepy">' + face('sleepy', 100, 108, .95) + '</g>' +
      '<g class="face face-happy">' + face('happy', 100, 108, .95) + '</g>' +
      '<g class="face face-surprised">' + face('surprised', 100, 108, .95) + '</g></svg>';
  }

  function cloudSVG(rainy) {
    return '<svg viewBox="0 0 220 150" aria-hidden="true">' +
      '<g class="cloud-body">' +
      '<circle cx="62" cy="98" r="34"/><circle cx="102" cy="76" r="42"/><circle cx="146" cy="92" r="36"/>' +
      '<rect x="34" y="86" width="152" height="38" rx="19"/></g>' +
      '<g class="face face-happy">' + face('happy', 110, 96, .62) + '</g>' +
      (rainy ? '<g class="face face-surprised">' + face('surprised', 110, 96, .62) + '</g>' : '') +
      '</svg>';
  }

  function flowerSVG(color, tulip) {
    var head;
    if (tulip) {
      head = '<g class="flower-head"><path d="M72 22 q8 26 18 30 q-4-16 10-24 q8 12 18 8 q6 14 10 16 q-6 44-28 44 q-22 0-28-44Z" fill="' + color + '" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="72" r="34" fill="' + color + '" stroke="#fff" stroke-width="4"/><circle cx="100" cy="72" r="23" fill="#FFD93D"/>' +
        '<circle cx="92" cy="68" r="3.4" fill="#7C4A12"/><circle cx="108" cy="68" r="3.4" fill="#7C4A12"/><path d="M91 78q9 8 18 0" fill="none" stroke="#7C4A12" stroke-width="3.4" stroke-linecap="round"/></g>';
    } else {
      var petals = '', centers = [[110, 38], [150, 58], [158, 100], [134, 138], [86, 138], [62, 100], [70, 58]];
      for (var i = 0; i < centers.length; i++) {
        petals += '<circle cx="' + centers[i][0] + '" cy="' + centers[i][1] + '" r="26" fill="' + color + '" stroke="#fff" stroke-width="4"/>';
      }
      head = '<g class="flower-head">' + petals +
        '<circle cx="110" cy="92" r="33" fill="#FFD93D" stroke="#F4A900" stroke-width="4"/>' +
        '<circle cx="99" cy="88" r="4" fill="#7C4A12"/><circle cx="121" cy="88" r="4" fill="#7C4A12"/>' +
        '<path d="M99 100q11 9 22 0" fill="none" stroke="#7C4A12" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="90" cy="99" r="5.5" fill="#FFB3C7"/><circle cx="130" cy="99" r="5.5" fill="#FFB3C7"/></g>';
    }
    return '<svg viewBox="0 0 220 260" aria-hidden="true">' +
      '<path d="M110 252 C104 200 116 160 110 118" fill="none" stroke="#3DA35D" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M108 196 Q70 182 56 202 Q88 216 108 196Z" fill="#57C96B"/>' +
      '<path d="M112 222 Q150 208 164 228 Q132 242 112 222Z" fill="#7ED491"/>' + head + '</svg>';
  }

  function butterflySVG(color) {
    return '<svg viewBox="0 0 200 170" aria-hidden="true">' +
      '<ellipse cx="58" cy="62" rx="48" ry="34" fill="' + color + '" stroke="#fff" stroke-width="4" transform="rotate(-24 58 62)"/>' +
      '<ellipse cx="142" cy="62" rx="48" ry="34" fill="' + color + '" stroke="#fff" stroke-width="4" transform="rotate(24 142 62)"/>' +
      '<ellipse cx="66" cy="112" rx="38" ry="27" fill="' + color + '" opacity=".75" stroke="#fff" stroke-width="4" transform="rotate(20 66 112)"/>' +
      '<ellipse cx="134" cy="112" rx="38" ry="27" fill="' + color + '" opacity=".75" stroke="#fff" stroke-width="4" transform="rotate(-20 134 112)"/>' +
      '<ellipse cx="100" cy="92" rx="13" ry="44" fill="#5B4A68"/>' +
      '<circle cx="100" cy="44" r="15" fill="#5B4A68"/>' +
      '<path d="M94 32Q80 12 66 10M106 32Q120 12 134 10" fill="none" stroke="#5B4A68" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="95" cy="42" r="2.4" fill="#fff"/><circle cx="105" cy="42" r="2.4" fill="#fff"/></svg>';
  }

  function birdSVG() {
    return '<svg viewBox="0 0 240 210" aria-hidden="true">' +
      '<path d="M14 188 Q120 162 226 188" fill="none" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="120" cy="112" rx="74" ry="58" fill="#6ECBFF" stroke="#2B7FB8" stroke-width="6"/>' +
      '<ellipse cx="126" cy="128" rx="42" ry="34" fill="#E3F6FF"/>' +
      '<path d="M178 96 Q216 74 224 92 Q206 114 178 114Z" fill="#FFB35C" stroke="#E56F2E" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M58 92 Q20 66 12 88 Q34 112 62 112Z" fill="#9B7BFF" stroke="#7C5CD6" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="96" r="7" fill="#12344D"/><circle cx="102.5" cy="93.5" r="2.2" fill="#fff"/>' +
      '<path d="M112 108c8 7 16 7 24 0" fill="none" stroke="#12344D" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="82" cy="108" r="8" fill="#FFB3C7" opacity=".9"/></svg>';
  }

  function treeSVG() {
    return '<svg viewBox="0 0 220 260" aria-hidden="true">' +
      '<path d="M96 252 L104 150 Q110 138 116 150 L124 252Z" fill="#B07A4F" stroke="#8A5A44" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="66" cy="96" r="44" fill="#57C96B"/><circle cx="110" cy="64" r="52" fill="#7ED491"/><circle cx="154" cy="96" r="44" fill="#57C96B"/>' +
      '<circle cx="110" cy="108" r="46" fill="#8FE3A0"/>' +
      '<g fill="#FF6B6B" stroke="#E14B72" stroke-width="3"><circle cx="66" cy="88" r="8"/><circle cx="150" cy="80" r="8"/><circle cx="128" cy="122" r="8"/><circle cx="86" cy="124" r="8"/></g>' +
      '<circle cx="100" cy="98" r="4" fill="#14532D"/><circle cx="120" cy="98" r="4" fill="#14532D"/>' +
      '<path d="M100 112q10 8 20 0" fill="none" stroke="#14532D" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function windmillSVG() {
    var blades = '';
    for (var i = 0; i < 4; i++) {
      blades += '<path d="M110 72 Q128 34 110 8 Q92 34 110 72Z" fill="#FDE68A" stroke="#F4A900" stroke-width="4" stroke-linejoin="round" transform="rotate(' + (i * 90) + ' 110 72)"/>';
    }
    return '<svg viewBox="0 0 220 280" aria-hidden="true">' +
      '<path d="M78 272 L96 108 L124 108 L142 272Z" fill="#FFEDD5" stroke="#C98A4B" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M96 272 L100 196 Q110 186 120 196 L124 272Z" fill="#8A5A44"/>' +
      '<rect x="100" y="140" width="20" height="24" rx="8" fill="#7DD3FC" stroke="#0284C7" stroke-width="3"/>' +
      '<g class="wm-blades">' + blades + '<circle cx="110" cy="72" r="13" fill="#FF6B6B" stroke="#E14B72" stroke-width="4"/></g>' +
      '<circle cx="110" cy="72" r="5" fill="#fff"/></svg>';
  }

  function kiteSVG(color) {
    return '<svg viewBox="0 0 200 240" aria-hidden="true">' +
      '<path d="M100 10 L168 92 L100 196 L32 92Z" fill="' + color + '" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M100 10 L168 92 L100 92Z" fill="#FF9F43" opacity=".85"/>' +
      '<path d="M100 196 L32 92 L100 92Z" fill="#fff" opacity=".35"/>' +
      '<path d="M100 92 L100 196 M32 92 L168 92" stroke="#fff" stroke-width="4" opacity=".8"/>' +
      '<circle cx="88" cy="74" r="4.4" fill="#7C4A12"/><circle cx="112" cy="74" r="4.4" fill="#7C4A12"/>' +
      '<path d="M90 88q10 8 20 0" fill="none" stroke="#7C4A12" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M100 196 Q84 216 100 228 Q118 238 108 224" fill="none" stroke="#8A5A44" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function leafSVG(color) {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<path d="M100 14 C152 58 152 132 100 182 C48 132 48 58 100 14Z" fill="' + color + '" stroke="#fff" stroke-width="5"/>' +
      '<path d="M100 30 L100 176 M100 70 L128 54 M100 70 L72 54 M100 112 L130 96 M100 112 L70 96" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M100 182 q-2 8 -8 12" fill="none" stroke="#8A5A44" stroke-width="6" stroke-linecap="round"/></svg>';
  }

  function dandelionSVG() {
    var rays = '';
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      var x = 110 + Math.cos(a) * 44, y = 72 + Math.sin(a) * 44;
      rays += '<line x1="110" y1="72" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#CBD5E1" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="#fff" stroke="#CBD5E1" stroke-width="2.4"/>';
    }
    return '<svg viewBox="0 0 220 260" aria-hidden="true">' +
      '<path d="M110 252 C106 200 118 150 110 108" fill="none" stroke="#57C96B" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M110 210 Q74 198 62 216 Q90 230 110 210Z" fill="#7ED491"/>' + rays +
      '<circle cx="110" cy="72" r="17" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/></svg>';
  }

  function umbrellaSVG(color) {
    return '<svg viewBox="0 0 220 240" aria-hidden="true">' +
      '<g class="umbrella-canopy">' +
      '<path d="M14 104 A96 96 0 0 1 206 104 q-16-13-32 0 q-16-13-32 0 q-16-13-32 0 q-16-13-32 0 q-16-13-32 0 q-16-13-32 0Z" fill="' + color + '" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M110 12 L110 98 M110 12 Q72 40 52 96 M110 12 Q148 40 168 96" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="5"/></g>' +
      '<line x1="110" y1="100" x2="110" y2="196" stroke="#8A5A44" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M110 196 q0 22 -20 20" fill="none" stroke="#8A5A44" stroke-width="7" stroke-linecap="round"/></svg>';
  }

  function frogSVG() {
    return '<svg viewBox="0 0 220 190" aria-hidden="true">' +
      '<ellipse cx="110" cy="168" rx="88" ry="20" fill="#57C96B" stroke="#3DA35D" stroke-width="5"/>' +
      '<ellipse cx="110" cy="118" rx="72" ry="52" fill="#7ED491" stroke="#3DA35D" stroke-width="5"/>' +
      '<ellipse cx="110" cy="134" rx="42" ry="30" fill="#E9FBEF"/>' +
      '<circle cx="76" cy="66" r="21" fill="#7ED491" stroke="#3DA35D" stroke-width="5"/>' +
      '<circle cx="144" cy="66" r="21" fill="#7ED491" stroke="#3DA35D" stroke-width="5"/>' +
      '<circle cx="76" cy="68" r="11" fill="#fff"/><circle cx="144" cy="68" r="11" fill="#fff"/>' +
      '<circle cx="76" cy="70" r="5.5" fill="#14532D"/><circle cx="144" cy="70" r="5.5" fill="#14532D"/>' +
      '<path d="M84 104q26 18 52 0" fill="none" stroke="#14532D" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="66" cy="102" r="9" fill="#FFB3C7"/><circle cx="154" cy="102" r="9" fill="#FFB3C7"/></svg>';
  }

  function snailSVG() {
    return '<svg viewBox="0 0 220 170" aria-hidden="true">' +
      '<path d="M30 150 Q26 122 62 118 L150 118 Q168 118 172 134 Q176 150 158 150Z" fill="#FFB35C" stroke="#E56F2E" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="92" cy="84" r="52" fill="#FF8FAB" stroke="#E14B72" stroke-width="5"/>' +
      '<path d="M92 84 m-30 0 a30 30 0 1 1 30 30 a18 18 0 1 1 -18-18 a8 8 0 1 0 8 8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M168 118 Q176 88 162 72 M160 118 Q150 92 134 80" fill="none" stroke="#E56F2E" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="162" cy="70" r="9" fill="#FFB35C" stroke="#E56F2E" stroke-width="4"/>' +
      '<circle cx="132" cy="78" r="8" fill="#FFB35C" stroke="#E56F2E" stroke-width="4"/>' +
      '<circle cx="162" cy="70" r="3.4" fill="#5B3A12"/><circle cx="132" cy="78" r="3.2" fill="#5B3A12"/></svg>';
  }

  function starSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<path d="M100 12 L124 74 L190 80 L138 122 L154 188 L100 152 L46 188 L62 122 L10 80 L76 74Z" fill="#FFD93D" stroke="#F4A900" stroke-width="6" stroke-linejoin="round"/>' +
      '<circle cx="86" cy="98" r="6" fill="#7C4A12"/><circle cx="114" cy="98" r="6" fill="#7C4A12"/>' +
      '<path d="M88 116q12 10 24 0" fill="none" stroke="#7C4A12" stroke-width="5" stroke-linecap="round"/></svg>';
  }

  function dropSVG() {
    return '<svg viewBox="0 0 120 160" aria-hidden="true">' +
      '<path d="M60 8 C60 8 14 68 14 102 a46 46 0 0 0 92 0 C106 68 60 8 60 8Z" fill="#7DD3FC" stroke="#0284C7" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M38 96 a24 24 0 0 0 16 22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
      '<circle cx="50" cy="92" r="4.4" fill="#075985"/><circle cx="70" cy="92" r="4.4" fill="#075985"/>' +
      '<path d="M51 106q9 7 18 0" fill="none" stroke="#075985" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function bunnySVG() {
    return '<svg viewBox="0 0 240 200" aria-hidden="true">' +
      '<ellipse cx="118" cy="152" rx="92" ry="40" fill="#F1F5F9" stroke="#94A3B8" stroke-width="5"/>' +
      '<circle cx="178" cy="132" r="42" fill="#F8FAFC" stroke="#94A3B8" stroke-width="5"/>' +
      '<path d="M168 96 Q150 34 178 22 Q200 44 192 96Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M176 88 Q166 48 178 38 Q190 56 186 88Z" fill="#FFC7DD"/>' +
      '<circle cx="42" cy="140" r="18" fill="#fff" stroke="#CBD5E1" stroke-width="4"/>' +
      '<path d="M166 130q10 8 20 0" fill="none" stroke="#475569" stroke-width="4.4" stroke-linecap="round"/>' +
      '<circle cx="192" cy="142" r="4" fill="#FDA4AF"/><path d="M182 152q6 5 12 1" fill="none" stroke="#475569" stroke-width="3.6" stroke-linecap="round"/>' +
      '<circle cx="158" cy="140" r="8" fill="#FFD1E3" opacity=".9"/>' +
      '<text x="196" y="66" font-family="Arial" font-size="24" font-weight="bold" fill="#7DD3FC">z</text>' +
      '<text x="170" y="44" font-family="Arial" font-size="18" font-weight="bold" fill="#7DD3FC">z</text>' +
      '<text x="212" y="44" font-family="Arial" font-size="15" font-weight="bold" fill="#7DD3FC">z</text></svg>';
  }

  function owlSVG() {
    return '<svg viewBox="0 0 200 230" aria-hidden="true">' +
      '<path d="M16 204 Q100 182 184 204" fill="none" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="116" rx="72" ry="84" fill="#60A5FA" stroke="#2563EB" stroke-width="6"/>' +
      '<ellipse cx="100" cy="142" rx="44" ry="52" fill="#DBEAFE"/>' +
      '<path d="M44 62 L58 28 L82 54Z M156 62 L142 28 L118 54Z" fill="#60A5FA" stroke="#2563EB" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M66 92q10 9 20 0M114 92q10 9 20 0" fill="none" stroke="#12344D" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M94 106h12l-6 10Z" fill="#FFB35C" stroke="#E56F2E" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="36" cy="126" rx="16" ry="42" fill="#3B82F6" transform="rotate(14 36 126)"/>' +
      '<ellipse cx="164" cy="126" rx="16" ry="42" fill="#3B82F6" transform="rotate(-14 164 126)"/>' +
      '<path d="M88 194v10M112 194v10" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/></svg>';
  }

  function grassSVG() {
    var blades = '';
    var xs = [18, 44, 70, 96, 122, 148, 174];
    for (var i = 0; i < xs.length; i++) {
      var lean = (i % 2 === 0 ? -14 : 14);
      blades += '<path d="M' + xs[i] + ' 120 Q' + (xs[i] + lean) + ' 70 ' + (xs[i] + lean * 1.6) + ' 18" fill="none" stroke="' + (i % 2 ? '#57C96B' : '#3DA35D') + '" stroke-width="9" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 200 130" aria-hidden="true">' + blades + '</svg>';
  }

  window.WX_DATA = {
    VOICE: VOICE,
    TEXT: TEXT,
    WORLDS: WORLDS,
    ICONS: ICONS,
    CLOUD_COLORS: CLOUD_COLORS,
    FLOWER_COLORS: FLOWER_COLORS,
    RAINBOW_BANDS: RAINBOW_BANDS,
    ART: {
      sun: sunSVG,
      moon: moonSVG,
      cloud: cloudSVG,
      flower: flowerSVG,
      butterfly: butterflySVG,
      bird: birdSVG,
      tree: treeSVG,
      windmill: windmillSVG,
      kite: kiteSVG,
      leaf: leafSVG,
      dandelion: dandelionSVG,
      umbrella: umbrellaSVG,
      frog: frogSVG,
      snail: snailSVG,
      star: starSVG,
      drop: dropSVG,
      bunny: bunnySVG,
      owl: owlSVG,
      grass: grassSVG
    }
  };
})();