/* ============================================================
   Little Musician – data & artwork
   Musical notes (equal-temperament frequencies), the five
   worlds, dock icons, and every instrument illustration as
   inline SVG (crisp at any size, no image downloads).
   ============================================================ */
(function () {
  'use strict';

  var PIANO_NOTES = [
    { name: 'C', solfege: 'Do', freq: 261.63, color: '#FF8FAB' },
    { name: 'D', solfege: 'Re', freq: 293.66, color: '#FFB35C' },
    { name: 'E', solfege: 'Mi', freq: 329.63, color: '#FFD93D' },
    { name: 'F', solfege: 'Fa', freq: 349.23, color: '#7ED491' },
    { name: 'G', solfege: 'Sol', freq: 392.00, color: '#5BC8E8' },
    { name: 'A', solfege: 'La', freq: 440.00, color: '#7C9DFF' },
    { name: 'B', solfege: 'Si', freq: 493.88, color: '#B388FF' },
    { name: 'C', solfege: 'Do', freq: 523.25, color: '#FF8FAB' }
  ];

  var XYLO_NOTES = [
    { name: 'C', solfege: 'Do', freq: 523.25,  color: '#FF6B8A', len: 100 },
    { name: 'D', solfege: 'Re', freq: 587.33,  color: '#FF9F43', len: 96 },
    { name: 'E', solfege: 'Mi', freq: 659.25,  color: '#FFD93D', len: 92 },
    { name: 'F', solfege: 'Fa', freq: 698.46,  color: '#57C96B', len: 88 },
    { name: 'G', solfege: 'Sol', freq: 783.99,  color: '#3FB8CC', len: 84 },
    { name: 'A', solfege: 'La', freq: 880.00,  color: '#5C8DFF', len: 80 },
    { name: 'B', solfege: 'Si', freq: 987.77,  color: '#9B7BFF', len: 76 },
    { name: 'C', solfege: 'Do', freq: 1046.50, color: '#FF6B9D', len: 72 }
  ];

  var EXPRESSIONS = ['senang', 'tertawa', 'jatuh_cinta', 'terkejut', 'usil', 'malu'];

  var WORLDS = [
    { id: 'piano',     label: 'Piano',   scene: 'piano' },
    { id: 'drums',     label: 'Drums',   scene: 'drums' },
    { id: 'xylophone', label: 'Xylo',    scene: 'xylophone' },
    { id: 'garden',    label: 'Garden',  scene: 'garden' },
    { id: 'dance',     label: 'Dance',   scene: 'dance' }
  ];

  /* ---------- dock icons (48px grid) ---------- */

  var ICONS = {
    piano: '<svg viewBox="0 0 48 48" class="dock-icon"><rect x="5" y="8" width="38" height="32" rx="8" fill="#fff" stroke="#2563EB" stroke-width="2.4"/><g><rect x="10" y="13" width="7" height="9" rx="2" fill="#FF8FAB"/><rect x="18.5" y="13" width="7" height="9" rx="2" fill="#FFB35C"/><rect x="27" y="13" width="7" height="9" rx="2" fill="#FFD93D"/><rect x="35.5" y="13" width="6" height="9" rx="2" fill="#7ED491"/><rect x="10" y="25" width="7" height="9" rx="2" fill="#5BC8E8"/><rect x="18.5" y="25" width="7" height="9" rx="2" fill="#7C9DFF"/><rect x="27" y="25" width="7" height="9" rx="2" fill="#B388FF"/><rect x="35.5" y="25" width="6" height="9" rx="2" fill="#FF8FAB"/></g></svg>',
    drums: '<svg viewBox="0 0 48 48" class="dock-icon"><ellipse cx="24" cy="14" rx="16" ry="5" fill="#FFF2DF" stroke="#E56F2E" stroke-width="2.4"/><path d="M8 14 L12 36 Q24 41 36 36 L40 14 Q24 19 8 14Z" fill="#FF9F6E" stroke="#E56F2E" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 20 L20 30 M35 20 L28 30" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    xylophone: '<svg viewBox="0 0 48 48" class="dock-icon"><line x1="5" y1="15" x2="44" y2="15" stroke="#8A5A44" stroke-width="2.2" stroke-linecap="round"/><rect x="7" y="8" width="3.6" height="32" rx="1.8" fill="#FF6B8A"/><rect x="12" y="8" width="3.6" height="29" rx="1.8" fill="#FF9F43"/><rect x="17" y="8" width="3.6" height="26" rx="1.8" fill="#FFD93D"/><rect x="22" y="8" width="3.6" height="23" rx="1.8" fill="#57C96B"/><rect x="27" y="8" width="3.6" height="20" rx="1.8" fill="#3FB8CC"/><rect x="32" y="8" width="3.6" height="17" rx="1.8" fill="#5C8DFF"/><rect x="37" y="8" width="3.6" height="14" rx="1.8" fill="#9B7BFF"/><rect x="42" y="8" width="3.6" height="12" rx="1.8" fill="#FF6B9D"/></svg>',
    garden: '<svg viewBox="0 0 48 48" class="dock-icon"><g fill="#FF8FAB" stroke="#E55A7E" stroke-width="1.6"><circle cx="24" cy="12" r="6.5"/><circle cx="35" cy="20" r="6.5"/><circle cx="31" cy="32" r="6.5"/><circle cx="17" cy="32" r="6.5"/><circle cx="13" cy="20" r="6.5"/></g><circle cx="24" cy="22" r="6" fill="#FFD93D" stroke="#F4A900" stroke-width="1.8"/><circle cx="22" cy="21" r="1.1" fill="#7a4a12"/><circle cx="26" cy="21" r="1.1" fill="#7a4a12"/><path d="M22 24.5c1.3 1.1 2.7 1.1 4 0" fill="none" stroke="#7a4a12" stroke-width="1.6" stroke-linecap="round"/><path d="M24 44c0-6 0-10 0-13" stroke="#3da35d" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    dance: '<svg viewBox="0 0 48 48" class="dock-icon"><path d="M24 5l4.6 9.6 10.6 1.4-7.7 7.3 2 10.4L24 28.7l-9.5 5 2-10.4L8.8 16l10.6-1.4z" fill="#FFD93D" stroke="#F4A900" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 8v8M36 8c-3 1-4.5 3-4.5 5.5M40 6v8M40 6c-3 1-4.5 3-4.5 5.5" stroke="#B388FF" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };

  /* ---------- percussion illustrations ---------- */

  function bigDrumSVG() {
    return '<svg viewBox="0 0 260 240" aria-hidden="true">' +
      '<path d="M30 56 L50 186 Q130 210 210 186 L230 56 Q130 84 30 56Z" fill="#6ECBFF" stroke="#2B7FB8" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M52 84 L78 140 L104 92 L130 146 L156 92 L182 140 L208 84" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse cx="130" cy="56" rx="100" ry="27" fill="#FFF2DF" stroke="#E56F2E" stroke-width="6"/>' +
      '<circle cx="104" cy="52" r="5" fill="#7a4a12"/><circle cx="156" cy="52" r="5" fill="#7a4a12"/>' +
      '<path d="M116 62c9 8 19 8 28 0" fill="none" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="86" cy="62" r="7" fill="#FFB3C7" opacity=".85"/><circle cx="174" cy="62" r="7" fill="#FFB3C7" opacity=".85"/>' +
      '<ellipse cx="130" cy="196" rx="80" ry="12" fill="#2B7FB8" opacity=".25"/></svg>';
  }

  function bongosSVG() {
    return '<svg viewBox="0 0 240 210" aria-hidden="true">' +
      '<path d="M22 62 L36 168 Q58 182 80 168 L94 62Z" fill="#FFB35C" stroke="#D97E2B" stroke-width="6" stroke-linejoin="round"/>' +
      '<ellipse cx="58" cy="62" rx="36" ry="12" fill="#FFF2DF" stroke="#D97E2B" stroke-width="5"/>' +
      '<circle cx="48" cy="60" r="3.5" fill="#7a4a12"/><circle cx="68" cy="60" r="3.5" fill="#7a4a12"/><path d="M50 68c5 5 11 5 16 0" fill="none" stroke="#7a4a12" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M128 52 L144 182 Q172 200 200 182 L216 52Z" fill="#FF8FAB" stroke="#E55A7E" stroke-width="6" stroke-linejoin="round"/>' +
      '<ellipse cx="172" cy="52" rx="44" ry="14" fill="#FFF2DF" stroke="#E55A7E" stroke-width="5"/>' +
      '<circle cx="158" cy="50" r="4" fill="#7a4a12"/><circle cx="186" cy="50" r="4" fill="#7a4a12"/><path d="M160 60c8 7 16 7 24 0" fill="none" stroke="#7a4a12" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M40 92 L76 92 M40 118 L78 118 M148 88 L196 88 M150 122 L194 122" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  }

  function handDrumSVG() {
    return '<svg viewBox="0 0 220 230" aria-hidden="true">' +
      '<rect x="97" y="168" width="26" height="52" rx="11" fill="#C98A4B" stroke="#9A6630" stroke-width="5"/>' +
      '<circle cx="110" cy="100" r="82" fill="#FFE9BD" stroke="#C98A4B" stroke-width="8"/>' +
      '<circle cx="110" cy="100" r="64" fill="#FFF7E8" stroke="#E8BE7E" stroke-width="4"/>' +
      '<path d="M58 62 L162 138 M162 62 L58 138" stroke="#E8BE7E" stroke-width="4"/>' +
      '<circle cx="94" cy="92" r="5" fill="#7a4a12"/><circle cx="126" cy="92" r="5" fill="#7a4a12"/>' +
      '<path d="M98 108c8 7 16 7 24 0" fill="none" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="78" cy="106" r="7" fill="#FFB3C7" opacity=".9"/><circle cx="142" cy="106" r="7" fill="#FFB3C7" opacity=".9"/></svg>';
  }

  function tambourineSVG() {
    var jingles = [[110, 16], [158, 34], [186, 74], [194, 120], [172, 164], [132, 192], [88, 192], [48, 164], [26, 120], [34, 74], [62, 34]];
    var s = '<svg viewBox="0 0 220 220" aria-hidden="true">' +
      '<circle cx="110" cy="110" r="84" fill="#FFF7E8" stroke="#FF8FAB" stroke-width="17"/>' +
      '<circle cx="110" cy="110" r="66" fill="#FFFBF2" stroke="#F3C6D3" stroke-width="4"/>';
    for (var i = 0; i < jingles.length; i++) {
      s += '<circle cx="' + jingles[i][0] + '" cy="' + jingles[i][1] + '" r="9" fill="#FFD93D" stroke="#F4A900" stroke-width="3"/>';
    }
    s += '<circle cx="94" cy="102" r="5" fill="#7a4a12"/><circle cx="126" cy="102" r="5" fill="#7a4a12"/>' +
      '<path d="M97 118c9 8 17 8 26 0" fill="none" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="76" cy="116" r="8" fill="#FFB3C7" opacity=".9"/><circle cx="144" cy="116" r="8" fill="#FFB3C7" opacity=".9"/></svg>';
    return s;
  }

  function cymbalSVG() {
    return '<svg viewBox="0 0 220 240" aria-hidden="true">' +
      '<path d="M110 96 L110 196" stroke="#8A5A44" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M64 214 Q110 196 156 214" fill="none" stroke="#8A5A44" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M22 92 Q110 18 198 92 Q110 116 22 92Z" fill="#FFD93D" stroke="#F4A900" stroke-width="6" stroke-linejoin="round"/>' +
      '<ellipse cx="110" cy="77" rx="20" ry="10" fill="#FFE98A" stroke="#F4A900" stroke-width="4"/>' +
      '<path d="M48 84 Q110 104 172 84" fill="none" stroke="#F4A900" stroke-width="4" opacity=".7"/>' +
      '<circle cx="100" cy="70" r="4" fill="#7a4a12"/><circle cx="122" cy="70" r="4" fill="#7a4a12"/>' +
      '<path d="M102 80c6 5 12 5 18 0" fill="none" stroke="#7a4a12" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  /* ---------- magical garden illustrations ---------- */

  function flowerSVG(color) {
    var petals = '';
    var centers = [[110, 40], [152, 62], [158, 104], [132, 140], [88, 140], [62, 104], [68, 62]];
    for (var i = 0; i < centers.length; i++) {
      petals += '<circle cx="' + centers[i][0] + '" cy="' + centers[i][1] + '" r="27" fill="' + color + '" stroke="#fff" stroke-width="4"/>';
    }
    return '<svg viewBox="0 0 220 260" aria-hidden="true">' +
      '<path d="M110 252 C104 200 116 160 110 118" fill="none" stroke="#3DA35D" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M108 196 Q70 182 56 202 Q88 216 108 196Z" fill="#57C96B"/>' +
      '<path d="M112 222 Q150 208 164 228 Q132 242 112 222Z" fill="#7ED491"/>' + petals +
      '<circle cx="110" cy="95" r="34" fill="#FFD93D" stroke="#F4A900" stroke-width="5"/>' +
      '<circle cx="98" cy="90" r="4.5" fill="#7a4a12"/><circle cx="122" cy="90" r="4.5" fill="#7a4a12"/>' +
      '<path d="M99 103c7 6 15 6 22 0" fill="none" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="86" cy="101" r="6" fill="#FFB3C7"/><circle cx="134" cy="101" r="6" fill="#FFB3C7"/></svg>';
  }

  function starSVG() {
    return '<svg viewBox="0 0 220 220" aria-hidden="true">' +
      '<path d="M110 14l24 50 55 7-40 39 10 54-49-27-49 27 10-54-40-39 55-7z" fill="#FFD93D" stroke="#F4A900" stroke-width="7" stroke-linejoin="round"/>' +
      '<circle cx="94" cy="102" r="6" fill="#7a4a12"/><circle cx="126" cy="102" r="6" fill="#7a4a12"/>' +
      '<path d="M95 120c10 9 20 9 30 0" fill="none" stroke="#7a4a12" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="78" cy="117" r="8" fill="#FFB3C7"/><circle cx="142" cy="117" r="8" fill="#FFB3C7"/>' +
      '<path d="M38 52l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM184 44l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#B388FF"/></svg>';
  }

  function bellTreeSVG() {
    function bell(x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<path d="M-16 -16 h32 l7 30 a9 9 0 0 1 -9 12 h-28 a9 9 0 0 1 -9 -12Z" fill="#FFD93D" stroke="#F4A900" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="30" r="6" fill="#E56F2E"/><rect x="-5" y="-24" width="10" height="9" rx="4" fill="#C98A4B"/></g>';
    }
    return '<svg viewBox="0 0 260 260" aria-hidden="true">' +
      '<path d="M130 252 C126 200 132 160 128 118" fill="none" stroke="#8A5A44" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M129 132 Q84 96 48 104 M130 118 Q176 78 214 90 M129 104 Q132 62 110 40" fill="none" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="62" cy="88" r="17" fill="#7ED491"/><circle cx="96" cy="70" r="14" fill="#57C96B"/><circle cx="196" cy="72" r="17" fill="#7ED491"/><circle cx="162" cy="88" r="14" fill="#57C96B"/><circle cx="110" cy="34" r="15" fill="#A8E6A1"/>' +
      bell(48, 112, 1) + bell(96, 92, 0.85) + bell(214, 102, 1) + bell(158, 108, 0.85) + bell(112, 56, 0.9) +
      '<circle cx="118" cy="150" r="4" fill="#5B3A29"/><circle cx="140" cy="150" r="4" fill="#5B3A29"/>' +
      '<path d="M120 162c6 5 12 5 18 0" fill="none" stroke="#5B3A29" stroke-width="3.5" stroke-linecap="round"/></svg>';
  }

  function mushroomSVG() {
    return '<svg viewBox="0 0 220 230" aria-hidden="true">' +
      '<path d="M84 118 h52 l10 92 a12 12 0 0 1 -12 13 h-48 a12 12 0 0 1 -12 -13Z" fill="#FFF3DF" stroke="#D9A05B" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M14 122 Q110 6 206 122 Q110 150 14 122Z" fill="#FF6B8A" stroke="#E14B72" stroke-width="7" stroke-linejoin="round"/>' +
      '<circle cx="70" cy="82" r="16" fill="#fff" opacity=".9"/><circle cx="132" cy="58" r="12" fill="#fff" opacity=".9"/><circle cx="166" cy="96" r="10" fill="#fff" opacity=".9"/><circle cx="98" cy="102" r="8" fill="#fff" opacity=".9"/>' +
      '<circle cx="96" cy="150" r="5" fill="#7a4a12"/><circle cx="124" cy="150" r="5" fill="#7a4a12"/>' +
      '<path d="M98 166c8 7 16 7 24 0" fill="none" stroke="#7a4a12" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="82" cy="163" r="7" fill="#FFB3C7"/><circle cx="138" cy="163" r="7" fill="#FFB3C7"/></svg>';
  }

  function bubblesSVG() {
    return '<svg viewBox="0 0 220 220" aria-hidden="true">' +
      '<g fill="rgba(255,255,255,.45)" stroke="#7FC8E8" stroke-width="5">' +
      '<circle cx="70" cy="150" r="42"/><circle cx="128" cy="108" r="54"/><circle cx="168" cy="156" r="34"/><circle cx="96" cy="62" r="24"/></g>' +
      '<path d="M52 132a24 24 0 0 1 12-16M104 88a30 30 0 0 1 14-18M154 142a18 18 0 0 1 9-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="118" cy="104" r="5" fill="#2B7FB8"/><circle cx="140" cy="104" r="5" fill="#2B7FB8"/>' +
      '<path d="M119 119c7 6 14 6 21 0" fill="none" stroke="#2B7FB8" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M40 60c6-8 14-12 22-12M176 52c6-8 14-12 22-12" stroke="#B388FF" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  }

  function birdSVG() {
    return '<svg viewBox="0 0 260 220" aria-hidden="true">' +
      '<path d="M22 188 Q130 160 238 188" fill="none" stroke="#8A5A44" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M56 178 Q44 206 60 212 Q84 198 88 184Z" fill="#57C96B"/><path d="M204 178 Q216 206 200 212 Q176 198 172 184Z" fill="#57C96B"/>' +
      '<ellipse cx="130" cy="112" rx="78" ry="62" fill="#6ECBFF" stroke="#2B7FB8" stroke-width="6"/>' +
      '<ellipse cx="136" cy="128" rx="44" ry="36" fill="#E3F6FF"/>' +
      '<path d="M196 92 Q236 70 242 88 Q224 112 196 112Z" fill="#FFB35C" stroke="#E56F2E" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M62 92 Q22 66 14 86 Q36 112 66 114Z" fill="#9B7BFF" stroke="#7C5CD6" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="104" cy="92" r="7" fill="#12344D"/><circle cx="150" cy="92" r="7" fill="#12344D"/>' +
      '<circle cx="106.5" cy="89.5" r="2.2" fill="#fff"/><circle cx="152.5" cy="89.5" r="2.2" fill="#fff"/>' +
      '<path d="M118 112c8 7 16 7 24 0" fill="none" stroke="#12344D" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="82" cy="110" r="9" fill="#FFB3C7"/><circle cx="172" cy="110" r="9" fill="#FFB3C7"/>' +
      '<path d="M112 56 Q104 36 88 32 M132 52 Q132 30 118 20" fill="none" stroke="#FF6B8A" stroke-width="6" stroke-linecap="round"/></svg>';
  }

  function windChimeSVG() {
    return '<svg viewBox="0 0 240 260" aria-hidden="true">' +
      '<path d="M120 8 L120 34" stroke="#8A5A44" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="34" y="34" width="172" height="22" rx="11" fill="#C98A4B" stroke="#9A6630" stroke-width="5"/>' +
      '<g stroke="#8A5A44" stroke-width="3.5"><line x1="58" y1="56" x2="58" y2="96"/><line x1="92" y1="56" x2="92" y2="82"/><line x1="126" y1="56" x2="126" y2="104"/><line x1="160" y1="56" x2="160" y2="88"/><line x1="190" y1="56" x2="190" y2="100"/></g>' +
      '<rect x="46" y="96" width="24" height="86" rx="10" fill="#5BC8E8" stroke="#2B7FB8" stroke-width="4"/>' +
      '<rect x="80" y="82" width="24" height="66" rx="10" fill="#FFD93D" stroke="#F4A900" stroke-width="4"/>' +
      '<rect x="114" y="104" width="24" height="96" rx="10" fill="#FF8FAB" stroke="#E55A7E" stroke-width="4"/>' +
      '<rect x="148" y="88" width="24" height="74" rx="10" fill="#7ED491" stroke="#3DA35D" stroke-width="4"/>' +
      '<rect x="178" y="100" width="24" height="82" rx="10" fill="#B388FF" stroke="#8A5FD6" stroke-width="4"/>' +
      '<circle cx="120" cy="222" r="13" fill="#FF9F43" stroke="#E56F2E" stroke-width="4"/>' +
      '<path d="M126 34v160" stroke="#8A5A44" stroke-width="3.5"/></svg>';
  }

  function discoSVG() {
    return '<svg viewBox="0 0 200 230" aria-hidden="true">' +
      '<line x1="100" y1="6" x2="100" y2="48" stroke="#8A5A44" stroke-width="5"/>' +
      '<circle cx="100" cy="128" r="80" fill="#CFE8FF" stroke="#7C9DFF" stroke-width="6"/>' +
      '<path d="M28 98 H172 M24 128 H176 M34 158 H166 M58 60 Q100 84 142 60 M48 184 Q100 206 152 184" fill="none" stroke="#7C9DFF" stroke-width="4" opacity=".7"/>' +
      '<path d="M100 50 V206 M52 70 Q76 128 52 186 M148 70 Q124 128 148 186" fill="none" stroke="#7C9DFF" stroke-width="4" opacity=".7"/>' +
      '<circle cx="84" cy="118" r="6" fill="#43506B"/><circle cx="116" cy="118" r="6" fill="#43506B"/>' +
      '<path d="M86 138c9 8 19 8 28 0" fill="none" stroke="#43506B" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M34 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM166 34l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFD93D"/></svg>';
  }

  function noteSVG(color) {
    return '<svg viewBox="0 0 120 150" aria-hidden="true">' +
      '<ellipse cx="42" cy="118" rx="24" ry="18" fill="' + color + '" transform="rotate(-18 42 118)"/>' +
      '<rect x="60" y="28" width="11" height="94" rx="5" fill="' + color + '"/>' +
      '<path d="M60 28 Q102 40 96 84 Q84 58 60 52Z" fill="' + color + '"/>' +
      '<circle cx="36" cy="112" r="5" fill="#fff" opacity=".75"/></svg>';
  }

  window.LM_DATA = {
    PIANO_NOTES: PIANO_NOTES,
    XYLO_NOTES: XYLO_NOTES,
    EXPRESSIONS: EXPRESSIONS,
    WORLDS: WORLDS,
    ICONS: ICONS,
    ART: {
      bigDrum: bigDrumSVG,
      bongos: bongosSVG,
      handDrum: handDrumSVG,
      tambourine: tambourineSVG,
      cymbal: cymbalSVG,
      flower: flowerSVG,
      star: starSVG,
      bellTree: bellTreeSVG,
      mushroom: mushroomSVG,
      bubbles: bubblesSVG,
      bird: birdSVG,
      windChime: windChimeSVG,
      disco: discoSVG,
      note: noteSVG
    }
  };
})();
