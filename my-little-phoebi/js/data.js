/* ============================================================
   My Little Phoebi – data & artwork
   Six rooms of Phoebi's little house, foods, toys, furniture,
   dress-up accessories, and the Indonesian narration bank.
   Phoebi herself is the existing artwork in
   ../assets/phoebi/ (reused unchanged).
   ============================================================ */
(function () {
  'use strict';

  var VOICE = {
    halo:  { file: 'assets/voice/halo.mp3',  text: 'Halo, Phoebi!' },
    nyam:  { file: 'assets/voice/nyam.mp3',  text: 'Nyam, nyam, nyam!' },
    mandi: { file: 'assets/voice/mandi.mp3', text: 'Mandi yuk!' },
    tidur: { file: 'assets/voice/tidur.mp3', text: 'Tidur yuk!' },
    main:  { file: 'assets/voice/main.mp3',  text: 'Ayo bermain!' }
  };

  var TEXT = {
    enak: 'Enak!',
    segar: 'Segar!',
    mimpi: 'Mimpi indah!',
    sayang: 'Sayang Phoebi!',
    cantik: 'Cantik!'
  };

  var ROOMS = [
    { id: 'living',  label: 'Rumah', scene: 'living',  enter: { key: 'halo',  text: 'Halo, Phoebi!' } },
    { id: 'kitchen', label: 'Makan', scene: 'kitchen', enter: { key: 'nyam',  text: 'Nyam, nyam, nyam!' } },
    { id: 'bath',    label: 'Mandi', scene: 'bath',    enter: { key: 'mandi', text: 'Mandi yuk!' } },
    { id: 'bedroom', label: 'Tidur', scene: 'bedroom', enter: { key: 'tidur', text: 'Tidur yuk!' } },
    { id: 'play',    label: 'Main',  scene: 'play',    enter: { key: 'main',  text: 'Ayo bermain!' } },
    { id: 'dress',   label: 'Gaya',  scene: 'dress',   enter: null }
  ];

  var FOODS = [
    { id: 'banana',     label: 'Pisang',   sound: 'chew' },
    { id: 'apple',      label: 'Apel',     sound: 'chew' },
    { id: 'strawberry', label: 'Stroberi', sound: 'chew' },
    { id: 'milk',       label: 'Susu',     sound: 'gulp' },
    { id: 'cookie',     label: 'Biskuit',  sound: 'chew' },
    { id: 'carrot',     label: 'Wortel',   sound: 'chew' }
  ];

  var EXPRESSIONS = ['senang', 'tertava', 'jatuh_cinta', 'terkejut', 'usil', 'malu', 'ngantuk', 'terharu', 'bingung'];

  var ICONS = {
    living: '<svg viewBox="0 0 48 48" class="pet-icon"><path d="M7 23 L24 8 L41 23 V40 a3 3 0 0 1 -3 3 H29 V31 h-10 v12 H10 a3 3 0 0 1 -3 -3Z" fill="#fff" stroke="#E56F2E" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="21" r="3" fill="#FFD93D"/></svg>',
    kitchen: '<svg viewBox="0 0 48 48" class="pet-icon"><path d="M24 17c3-5 10-6 13-2 3 4 0 13-5 18-3 3-6 3-8 3s-5 0-8-3c-5-5-8-14-5-18 3-4 10-3 13 2Z" fill="#FF6B6B" stroke="#D63C4A" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 16q1-6 6-8" fill="none" stroke="#8A5A44" stroke-width="2.4" stroke-linecap="round"/><path d="M30 8q7-2 8 4q-6 2-8-4Z" fill="#57C96B"/><circle cx="20" cy="25" r="1.6" fill="#fff"/><circle cx="28" cy="25" r="1.6" fill="#fff"/><path d="M21 29q3 2.4 6 0" fill="none" stroke="#7C1A24" stroke-width="1.7" stroke-linecap="round"/></svg>',
    bath: '<svg viewBox="0 0 48 48" class="pet-icon"><path d="M6 22h36v4a12 12 0 0 1-12 12H18A12 12 0 0 1 6 26Z" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 22a6 6 0 0 1 12 0M24 22a6 6 0 0 1 12 0" fill="#fff" stroke="#0284C7" stroke-width="2"/><circle cx="13" cy="24" r="1.5" fill="#fff"/><circle cx="24" cy="25" r="1.5" fill="#fff"/><circle cx="35" cy="24" r="1.5" fill="#fff"/></svg>',
    bedroom: '<svg viewBox="0 0 48 48" class="pet-icon"><path d="M30 5a16 16 0 1 0 13 24A18 18 0 0 1 30 5Z" fill="#FFE98A" stroke="#F4A900" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 9l1.4 3.2L16 14l-3.6 1.4L11 19l-1.4-3.6L6 14l3.6-1.8Z" fill="#FFD93D"/><path d="M33 33q2-2.2 4.2-.7M30 37q3.2 2.8 7 .6" fill="none" stroke="#7C4A12" stroke-width="1.8" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 48 48" class="pet-icon"><circle cx="24" cy="24" r="16" fill="#FF8FAB" stroke="#E14B72" stroke-width="2.2"/><path d="M10 18a16 16 0 0 1 28 0M12 32a16 16 0 0 0 24 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 8v32M8 24h32" stroke="#fff" stroke-width="3" opacity=".7"/></svg>',
    dress: '<svg viewBox="0 0 48 48" class="pet-icon"><path d="M24 20 L8 11 Q4 22 9 30 L24 26Z" fill="#FF8FAB" stroke="#E14B72" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 20 L40 11 Q44 22 39 30 L24 26Z" fill="#FF8FAB" stroke="#E14B72" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="23" r="4.4" fill="#FFD93D" stroke="#F4A900" stroke-width="2"/></svg>'
  };

  /* ---------- foods (each with a tiny friendly face) ---------- */

  function foodFace(cx, cy) {
    return '<circle cx="' + (cx - 11) + '" cy="' + cy + '" r="4" fill="#5B3A12"/>' +
      '<circle cx="' + (cx + 11) + '" cy="' + cy + '" r="4" fill="#5B3A12"/>' +
      '<path d="M' + (cx - 10) + ' ' + (cy + 12) + 'q10 8 20 0" fill="none" stroke="#5B3A12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 20) + '" cy="' + (cy + 9) + '" r="6" fill="#FFB3C7" opacity=".85"/>' +
      '<circle cx="' + (cx + 20) + '" cy="' + (cy + 9) + '" r="6" fill="#FFB3C7" opacity=".85"/>';
  }

  var FOODS_ART = {
    banana: '<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M30 30 Q60 128 142 132 Q168 134 176 116 Q178 104 162 106 Q84 112 52 34 Q44 18 32 22 Q24 25 30 30Z" fill="#FFD93D" stroke="#E8A90C" stroke-width="6" stroke-linejoin="round"/><path d="M46 44 Q74 112 140 118" fill="none" stroke="#F4C542" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="28" r="8" fill="#8A5A44"/>' + foodFace(104, 84) + '</svg>',
    apple: '<svg viewBox="0 0 200 190" aria-hidden="true"><path d="M100 52c10-16 34-20 46-6 12 14 6 44-8 64-12 17-26 22-38 22s-26-5-38-22c-14-20-20-50-8-64 12-14 36-10 46 6Z" fill="#FF6B6B" stroke="#D63C4A" stroke-width="6" stroke-linejoin="round"/><path d="M100 50q2-18 18-26" fill="none" stroke="#8A5A44" stroke-width="7" stroke-linecap="round"/><path d="M118 24q22-6 28 10q-16 10-28-10Z" fill="#57C96B"/>' + foodFace(100, 92) + '</svg>',
    strawberry: '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M34 66 Q100 34 166 66 Q172 118 116 172 Q100 186 84 172 Q28 118 34 66Z" fill="#FF5A76" stroke="#D63C4A" stroke-width="6" stroke-linejoin="round"/><path d="M60 44 Q100 18 140 44 Q124 62 100 58 Q76 62 60 44Z" fill="#57C96B"/><path d="M100 40 L100 20" stroke="#3DA35D" stroke-width="8" stroke-linecap="round"/><g fill="#FFE3E8"><circle cx="66" cy="92" r="5"/><circle cx="100" cy="84" r="5"/><circle cx="134" cy="92" r="5"/><circle cx="80" cy="124" r="5"/><circle cx="120" cy="124" r="5"/><circle cx="100" cy="148" r="5"/></g>' + foodFace(100, 106) + '</svg>',
    milk: '<svg viewBox="0 0 200 220" aria-hidden="true"><rect x="78" y="14" width="44" height="26" rx="9" fill="#FF6B6B" stroke="#D63C4A" stroke-width="5"/><path d="M70 52 Q64 120 72 188 Q74 206 94 206 L106 206 Q126 206 128 188 Q136 120 130 52Z" fill="#fff" stroke="#CBD5E1" stroke-width="6" stroke-linejoin="round"/><ellipse cx="100" cy="128" rx="34" ry="30" fill="#DBEAFE"/><ellipse cx="88" cy="118" rx="9" ry="7" fill="#43506B"/><ellipse cx="112" cy="138" rx="11" ry="8" fill="#43506B"/><circle cx="94" cy="124" r="3.4" fill="#43506B"/><circle cx="106" cy="124" r="3.4" fill="#43506B"/><path d="M95 133q5 4 10 0" fill="none" stroke="#43506B" stroke-width="3" stroke-linecap="round"/></svg>',
    cookie: '<svg viewBox="0 0 200 190" aria-hidden="true"><circle cx="100" cy="95" r="78" fill="#E8B06E" stroke="#C98A4B" stroke-width="6"/><g fill="#7C4A12"><circle cx="62" cy="62" r="9"/><circle cx="138" cy="56" r="8"/><circle cx="150" cy="116" r="9"/><circle cx="54" cy="128" r="8"/><circle cx="104" cy="150" r="8"/><circle cx="84" cy="40" r="7"/></g>' + foodFace(100, 92) + '</svg>',
    carrot: '<svg viewBox="0 0 200 210" aria-hidden="true"><path d="M58 62 Q128 44 142 66 Q150 96 104 150 Q74 186 60 196 Q48 204 50 188 Q56 120 58 62Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="6" stroke-linejoin="round"/><path d="M84 66 q-14 0 -22 8 M108 92 q-16 2 -24 12 M96 126 q-14 4 -20 14" fill="none" stroke="#E56F2E" stroke-width="5" stroke-linecap="round"/><path d="M92 52 Q78 18 58 12 M102 48 Q104 14 122 6 M112 54 Q130 26 148 28" fill="none" stroke="#3DA35D" stroke-width="9" stroke-linecap="round"/>' + foodFace(100, 104) + '</svg>'
  };

  /* ---------- bathroom ---------- */

  function soapSVG() {
    return '<svg viewBox="0 0 160 200" aria-hidden="true">' +
      '<rect x="52" y="52" width="56" height="118" rx="22" fill="#7DD3FC" stroke="#0284C7" stroke-width="6"/>' +
      '<path d="M80 52 V28 h26" fill="none" stroke="#0284C7" stroke-width="9" stroke-linecap="round"/>' +
      '<rect x="100" y="20" width="24" height="12" rx="6" fill="#FF8FAB" stroke="#E14B72" stroke-width="4"/>' +
      '<circle cx="80" cy="104" r="24" fill="#fff"/><circle cx="72" cy="98" r="3.4" fill="#075985"/><circle cx="88" cy="98" r="3.4" fill="#075985"/>' +
      '<path d="M73 110q7 6 14 0" fill="none" stroke="#075985" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="46" cy="70" r="10" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="3"/><circle cx="118" cy="84" r="13" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="3"/><circle cx="108" cy="150" r="8" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="3"/></svg>';
  }

  function showerSVG() {
    var drops = '';
    for (var i = 0; i < 5; i++) {
      drops += '<path class="shower-drop sd' + i + '" d="M' + (86 + i * 16) + ' 96 q6 12 0 18 q-6-6 0-18" fill="#7DD3FC"/>';
    }
    return '<svg viewBox="0 0 220 190" aria-hidden="true">' +
      '<path d="M40 168 V44 Q40 18 74 18 H128" fill="none" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M112 18 h52 l14 40 H98Z" fill="#CBD5E1" stroke="#64748B" stroke-width="5" stroke-linejoin="round"/>' +
      '<g class="shower-drops">' + drops + '</g></svg>';
  }

  function towelSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<line x1="16" y1="34" x2="184" y2="34" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M52 34 h96 v120 q-12 14 -24 0 q-12 14 -24 0 q-12 14 -24 0 q-12 14 -24 0Z" fill="#FFD93D" stroke="#E8A90C" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M52 62 h96 M52 86 h96" stroke="#F4A900" stroke-width="7" opacity=".65"/>' +
      '<circle cx="86" cy="122" r="4" fill="#B45309"/><circle cx="114" cy="122" r="4" fill="#B45309"/>' +
      '<path d="M90 136q10 8 20 0" fill="none" stroke="#B45309" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function duckSVG() {
    return '<svg viewBox="0 0 210 170" aria-hidden="true">' +
      '<path d="M28 112 Q20 78 58 72 Q66 44 96 42 Q128 42 130 74 Q158 78 176 100 Q186 114 168 120 Q96 140 28 112Z" fill="#FFD93D" stroke="#E8A90C" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M126 66 Q158 62 176 78 Q150 92 128 86Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="104" cy="62" r="5" fill="#5B3A12"/><circle cx="86" cy="92" r="8" fill="#FFB3C7"/>' +
      '<path d="M52 96 q22 12 46 4" fill="none" stroke="#E8A90C" stroke-width="5" stroke-linecap="round"/></svg>';
  }

  function tubSVG() {
    return '<svg viewBox="0 0 260 150" aria-hidden="true">' +
      '<circle cx="52" cy="34" r="17" fill="#E0F2FE" opacity=".95"/><circle cx="92" cy="20" r="21" fill="#E0F2FE" opacity=".95"/>' +
      '<circle cx="140" cy="26" r="15" fill="#E0F2FE" opacity=".95"/><circle cx="186" cy="18" r="19" fill="#E0F2FE" opacity=".95"/><circle cx="222" cy="36" r="14" fill="#E0F2FE" opacity=".95"/>' +
      '<path d="M14 52 h232 v18 a58 58 0 0 1-58 58 H72 a58 58 0 0 1-58-58Z" fill="#7DD3FC" stroke="#0284C7" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M14 52 h232" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M72 128 l-8 16 M188 128 l8 16" stroke="#64748B" stroke-width="9" stroke-linecap="round"/></svg>';
  }

  /* ---------- bedroom ---------- */

  function bedSVG() {
    return '<svg viewBox="0 0 280 200" aria-hidden="true">' +
      '<rect x="18" y="30" width="34" height="150" rx="16" fill="#B07A4F" stroke="#8A5A44" stroke-width="6"/>' +
      '<rect x="30" y="104" width="236" height="44" rx="18" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="5"/>' +
      '<rect x="44" y="66" width="72" height="42" rx="18" fill="#fff" stroke="#E2E8F0" stroke-width="5"/>' +
      '<path d="M120 92 h132 q14 0 14 16 v34 q0 14-14 14 H120Z" fill="#7C9DFF" stroke="#5B7FE0" stroke-width="5" stroke-linejoin="round"/>' +
      '<g fill="#FFE98A"><path d="M150 110l2.4 5.4 5.6 2.2-5.6 2.2-2.4 5.4-2.4-5.4-5.6-2.2 5.6-2.2Z"/><path d="M196 126l2 4.6 4.8 1.8-4.8 1.8-2 4.6-2-4.6-4.8-1.8 4.8-1.8Z"/><circle cx="228" cy="116" r="4"/></g>' +
      '<path d="M52 148 v26 M240 148 v26" stroke="#8A5A44" stroke-width="10" stroke-linecap="round"/></svg>';
  }

  /* ---------- living room furniture ---------- */

  function lampSVG() {
    return '<svg viewBox="0 0 200 240" aria-hidden="true">' +
      '<circle class="lamp-bulb" cx="100" cy="56" r="20" fill="#FFF3C4"/>' +
      '<path d="M62 22h76l14 58H48Z" fill="#FFB35C" stroke="#E56F2E" stroke-width="6" stroke-linejoin="round"/>' +
      '<line x1="100" y1="80" x2="100" y2="196" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M58 214 h84" stroke="#8A5A44" stroke-width="12" stroke-linecap="round"/></svg>';
  }

  function tvSVG() {
    return '<svg viewBox="0 0 220 170" aria-hidden="true">' +
      '<path d="M80 44 L52 14 M140 44 L168 14" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="52" cy="14" r="8" fill="#FF6B6B"/><circle cx="168" cy="14" r="8" fill="#FF6B6B"/>' +
      '<rect x="22" y="42" width="176" height="104" rx="20" fill="#334155" stroke="#1E293B" stroke-width="6"/>' +
      '<rect class="tv-screen" x="38" y="58" width="144" height="72" rx="14" fill="#7DD3FC"/>' +
      '<path class="tv-play" d="M96 78 L130 94 L96 110Z" fill="#fff"/>' +
      '<path d="M72 142 h76" stroke="#1E293B" stroke-width="10" stroke-linecap="round"/></svg>';
  }

  function plantSVG() {
    return '<svg viewBox="0 0 200 230" aria-hidden="true">' +
      '<path d="M100 150 Q60 90 34 96 Q58 146 100 150Z" fill="#57C96B"/>' +
      '<path d="M100 150 Q140 90 166 96 Q142 146 100 150Z" fill="#7ED491"/>' +
      '<path d="M100 150 Q100 70 76 44 Q112 66 100 150Z" fill="#3DA35D"/>' +
      '<path d="M100 150 Q126 84 150 62 Q146 122 100 150Z" fill="#57C96B"/>' +
      '<path d="M62 148 h76 l-10 64 a12 12 0 0 1-12 10 H84 a12 12 0 0 1-12-10Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="6" stroke-linejoin="round"/></svg>';
  }

  function sofaSVG() {
    return '<svg viewBox="0 0 260 170" aria-hidden="true">' +
      '<rect x="30" y="52" width="200" height="74" rx="26" fill="#FF8FAB" stroke="#E14B72" stroke-width="6"/>' +
      '<rect x="10" y="86" width="48" height="62" rx="22" fill="#FF9FB8" stroke="#E14B72" stroke-width="6"/>' +
      '<rect x="202" y="86" width="48" height="62" rx="22" fill="#FF9FB8" stroke="#E14B72" stroke-width="6"/>' +
      '<rect x="58" y="108" width="62" height="34" rx="14" fill="#FFC2D4"/><rect x="140" y="108" width="62" height="34" rx="14" fill="#FFC2D4"/>' +
      '<path d="M62 142 v14 M198 142 v14" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/></svg>';
  }

  function toyboxSVG() {
    return '<svg viewBox="0 0 220 180" aria-hidden="true">' +
      '<circle cx="70" cy="52" r="24" fill="#FF6B6B" stroke="#D63C4A" stroke-width="5"/>' +
      '<rect x="104" y="34" width="30" height="30" rx="8" fill="#FFD93D" stroke="#E8A90C" stroke-width="5" transform="rotate(14 119 49)"/>' +
      '<path d="M150 30 q14 22 0 36 q-14-14 0-36Z" fill="#57C96B" stroke="#3DA35D" stroke-width="5"/>' +
      '<path d="M36 78 h148 l-12 84 a14 14 0 0 1-14 11 H62 a14 14 0 0 1-14-11Z" fill="#7C9DFF" stroke="#5B7FE0" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M36 78 q74-26 148 0" fill="none" stroke="#5B7FE0" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="96" cy="120" r="10" fill="#FFD93D"/><path d="M120 112l6 12h-12Z" fill="#FF6B9D"/></svg>';
  }

  function pictureSVG() {
    return '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<rect x="14" y="14" width="172" height="132" rx="14" fill="#B07A4F" stroke="#8A5A44" stroke-width="7"/>' +
      '<rect x="32" y="32" width="136" height="96" rx="8" fill="#BAE6FD"/>' +
      '<circle cx="126" cy="58" r="15" fill="#FFD93D"/>' +
      '<path d="M32 112 L76 66 L104 98 L128 76 L168 112 L168 128 L32 128Z" fill="#7ED491"/>' +
      '<path d="M60 108q6-6 12 0q6-6 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>';
  }

  /* ---------- playground toys ---------- */

  function ballSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="82" fill="#FF6B6B" stroke="#D63C4A" stroke-width="6"/>' +
      '<path d="M24 74a82 82 0 0 1 152 0" fill="none" stroke="#fff" stroke-width="13"/>' +
      '<path d="M32 128a82 82 0 0 0 136 0" fill="none" stroke="#FFD93D" stroke-width="13"/>' +
      '<circle cx="72" cy="92" r="7" fill="#7C1A24"/><circle cx="128" cy="92" r="7" fill="#7C1A24"/>' +
      '<path d="M76 112q24 18 48 0" fill="none" stroke="#7C1A24" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="52" cy="106" r="11" fill="#FFB3C7"/><circle cx="148" cy="106" r="11" fill="#FFB3C7"/></svg>';
  }

  function balloonSVG(color) {
    return '<svg viewBox="0 0 160 240" aria-hidden="true">' +
      '<path d="M80 150 q-18 26 4 40 q20 12 8 34" fill="none" stroke="#94A3B8" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="80" cy="78" rx="60" ry="72" fill="' + color + '" stroke="rgba(0,0,0,.14)" stroke-width="5"/>' +
      '<path d="M52 48a42 54 0 0 1 22-22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M70 146 h20 l-10 14Z" fill="' + color + '" stroke="rgba(0,0,0,.14)" stroke-width="4" stroke-linejoin="round"/></svg>';
  }

  function blockSVG(letter, color) {
    return '<svg viewBox="0 0 160 160" aria-hidden="true">' +
      '<rect x="14" y="14" width="132" height="132" rx="22" fill="' + color + '" stroke="rgba(0,0,0,.16)" stroke-width="6"/>' +
      '<rect x="34" y="34" width="92" height="92" rx="16" fill="rgba(255,255,255,.92)"/>' +
      '<text x="80" y="104" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial" font-size="62" font-weight="bold" fill="' + color + '">' + letter + '</text></svg>';
  }

  function topSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="34" r="14" fill="#FF6B6B" stroke="#D63C4A" stroke-width="5"/>' +
      '<line x1="100" y1="48" x2="100" y2="72" stroke="#8A5A44" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M30 76 h140 l-22 52 a58 30 0 0 1-96 0Z" fill="#7DD3FC" stroke="#0284C7" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M52 96 h96" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M100 128 v44" stroke="#64748B" stroke-width="9" stroke-linecap="round"/></svg>';
  }

  function teddySVG() {
    return '<svg viewBox="0 0 200 210" aria-hidden="true">' +
      '<circle cx="58" cy="52" r="24" fill="#C98A4B" stroke="#9A6630" stroke-width="6"/><circle cx="142" cy="52" r="24" fill="#C98A4B" stroke="#9A6630" stroke-width="6"/>' +
      '<circle cx="58" cy="52" r="11" fill="#FFE9BD"/><circle cx="142" cy="52" r="11" fill="#FFE9BD"/>' +
      '<ellipse cx="100" cy="132" rx="54" ry="58" fill="#D9A05B" stroke="#9A6630" stroke-width="6"/>' +
      '<ellipse cx="100" cy="140" rx="30" ry="36" fill="#FFE9BD"/>' +
      '<circle cx="100" cy="66" r="44" fill="#D9A05B" stroke="#9A6630" stroke-width="6"/>' +
      '<ellipse cx="100" cy="80" rx="20" ry="15" fill="#FFE9BD"/>' +
      '<circle cx="84" cy="60" r="5" fill="#5B3A12"/><circle cx="116" cy="60" r="5" fill="#5B3A12"/>' +
      '<ellipse cx="100" cy="74" rx="7" ry="5" fill="#7C4A12"/><path d="M100 79v8M88 90q12 9 24 0" fill="none" stroke="#7C4A12" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  function xyloMiniSVG() {
    return '<svg viewBox="0 0 220 160" aria-hidden="true">' +
      '<rect x="18" y="26" width="184" height="30" rx="15" fill="#FF6B8A" stroke="#D63C5A" stroke-width="5"/>' +
      '<rect x="36" y="68" width="148" height="30" rx="15" fill="#FFD93D" stroke="#E8A90C" stroke-width="5"/>' +
      '<rect x="54" y="110" width="112" height="30" rx="15" fill="#57C96B" stroke="#3DA35D" stroke-width="5"/>' +
      '<circle cx="40" cy="41" r="6" fill="#fff"/><circle cx="180" cy="41" r="6" fill="#fff"/>' +
      '<circle cx="58" cy="83" r="6" fill="#fff"/><circle cx="162" cy="83" r="6" fill="#fff"/>' +
      '<circle cx="76" cy="125" r="6" fill="#fff"/><circle cx="144" cy="125" r="6" fill="#fff"/>' +
      '<line x1="196" y1="30" x2="150" y2="96" stroke="#B07A4F" stroke-width="8" stroke-linecap="round"/><circle cx="147" cy="100" r="13" fill="#FF9F43" stroke="#E56F2E" stroke-width="4"/></svg>';
  }

  /* ---------- dress-up accessories (worn over Phoebi's photo) ---------- */

  var ACCESSORIES = {
    partyhat: '<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M80 12 L132 128 Q80 148 28 128Z" fill="#FF6B6B" stroke="#D63C4A" stroke-width="6" stroke-linejoin="round"/><path d="M52 84 Q80 98 108 84" fill="none" stroke="#FFD93D" stroke-width="11"/><circle cx="80" cy="14" r="15" fill="#FFD93D" stroke="#F4A900" stroke-width="5"/></svg>',
    crown: '<svg viewBox="0 0 180 120" aria-hidden="true"><path d="M14 96 L22 34 L62 68 L90 22 L118 68 L158 34 L166 96Z" fill="#FFD93D" stroke="#E8A90C" stroke-width="6" stroke-linejoin="round"/><rect x="14" y="92" width="152" height="18" rx="9" fill="#F4A900"/><circle cx="90" cy="70" r="9" fill="#FF6B9D"/><circle cx="50" cy="80" r="7" fill="#3FA7F5"/><circle cx="130" cy="80" r="7" fill="#57C96B"/></svg>',
    bow: '<svg viewBox="0 0 180 120" aria-hidden="true"><path d="M86 58 L18 22 Q6 58 18 94 L86 64Z" fill="#FF8FAB" stroke="#E14B72" stroke-width="6" stroke-linejoin="round"/><path d="M94 58 L162 22 Q174 58 162 94 L94 64Z" fill="#FF8FAB" stroke="#E14B72" stroke-width="6" stroke-linejoin="round"/><circle cx="90" cy="61" r="15" fill="#FFD93D" stroke="#F4A900" stroke-width="5"/></svg>',
    flowerclip: '<svg viewBox="0 0 140 140" aria-hidden="true"><g fill="#B388FF" stroke="#FFD93D" stroke-width="4"><circle cx="70" cy="32" r="24"/><circle cx="104" cy="56" r="24"/><circle cx="92" cy="94" r="24"/><circle cx="48" cy="94" r="24"/><circle cx="36" cy="56" r="24"/></g><circle cx="70" cy="68" r="20" fill="#FFD93D" stroke="#F4A900" stroke-width="4"/><circle cx="63" cy="65" r="3.4" fill="#7C4A12"/><circle cx="77" cy="65" r="3.4" fill="#7C4A12"/><path d="M63 73q7 6 14 0" fill="none" stroke="#7C4A12" stroke-width="3.4" stroke-linecap="round"/></svg>',
    glasses: '<svg viewBox="0 0 220 90" aria-hidden="true"><rect x="14" y="18" width="80" height="54" rx="24" fill="#334155" opacity=".92"/><rect x="126" y="18" width="80" height="54" rx="24" fill="#334155" opacity=".92"/><path d="M94 34q16-12 32 0" fill="none" stroke="#334155" stroke-width="9" stroke-linecap="round"/><path d="M14 26 L2 16 M206 26 L218 16" stroke="#334155" stroke-width="8" stroke-linecap="round"/><path d="M28 30l18 12M140 30l18 12" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/></svg>',
    scarf: '<svg viewBox="0 0 220 150" aria-hidden="true"><path class="acc-fill" d="M24 30 Q110 66 196 30 L186 78 Q110 108 34 78Z" fill="var(--acc,#7C9DFF)" stroke="rgba(0,0,0,.18)" stroke-width="5" stroke-linejoin="round"/><path class="acc-fill" d="M150 66 L176 66 L168 138 Q158 148 148 136Z" fill="var(--acc,#7C9DFF)" stroke="rgba(0,0,0,.18)" stroke-width="5" stroke-linejoin="round"/><path d="M150 118h24M152 132h22" stroke="rgba(255,255,255,.8)" stroke-width="7" stroke-linecap="round"/></svg>'
  };

  window.WX_DATA = {
    VOICE: VOICE,
    TEXT: TEXT,
    ROOMS: ROOMS,
    FOODS: FOODS,
    FOODS_ART: FOODS_ART,
    EXPRESSIONS: EXPRESSIONS,
    ICONS: ICONS,
    ACCESSORIES: ACCESSORIES,
    ART: {
      soap: soapSVG,
      shower: showerSVG,
      towel: towelSVG,
      duck: duckSVG,
      tub: tubSVG,
      bed: bedSVG,
      lamp: lampSVG,
      tv: tvSVG,
      plant: plantSVG,
      sofa: sofaSVG,
      toybox: toyboxSVG,
      picture: pictureSVG,
      ball: ballSVG,
      balloon: balloonSVG,
      block: blockSVG,
      top: topSVG,
      teddy: teddySVG,
      xyloMini: xyloMiniSVG
    }
  };
})();