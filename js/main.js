/* ============================================================
   Phoebi Chubi – My Little World
   Game logic: 4 worlds, tap + swipe everywhere (Pointer Events),
   Phoebi mascot expressions, particles, parent corner.

   Interaction model (the only two gestures a 1–2 year old needs):
     TAP   -> object bounces/spins/wiggles, sparkles, its own sound
     SWIPE -> object follows the finger, whooshes, springs back
              (balloons fly away, then float back)
   No score, no timer, no fail state — free sensory play.
   ============================================================ */
(function () {
  'use strict';

  var Audio = window.PhoebiAudio;
  var stage = document.getElementById('stage');
  var scene = document.getElementById('scene');
  var fxLayer = document.getElementById('fxLayer');

  /* ----------------------------------------------------------
     Cute storybook SVG art (all drawn inline, zero downloads)
     ---------------------------------------------------------- */

  function face(cx, cy, eyeR, mouthW, happy) {
    eyeR = eyeR || 3.4; mouthW = mouthW || 12;
    var eyes = happy
      ? '<path d="M' + (cx - 11) + ' ' + cy + ' q4 -5 8 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M' + (cx + 3) + ' ' + cy + ' q4 -5 8 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>'
      : '<circle cx="' + (cx - 8) + '" cy="' + cy + '" r="' + eyeR + '" fill="#5b3220"/>' +
        '<circle cx="' + (cx + 8) + '" cy="' + cy + '" r="' + eyeR + '" fill="#5b3220"/>' +
        '<circle cx="' + (cx - 7) + '" cy="' + (cy - 1.2) + '" r="1.1" fill="#fff"/>' +
        '<circle cx="' + (cx + 9) + '" cy="' + (cy - 1.2) + '" r="1.1" fill="#fff"/>';
    return eyes +
      '<path d="M' + (cx - mouthW / 2) + ' ' + (cy + 7) + ' q' + (mouthW / 2) + ' 6.5 ' + mouthW + ' 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="' + (cx - 15) + '" cy="' + (cy + 6) + '" rx="5.5" ry="3.6" fill="#ffb3c7" opacity=".75"/>' +
      '<ellipse cx="' + (cx + 15) + '" cy="' + (cy + 6) + '" rx="5.5" ry="3.6" fill="#ffb3c7" opacity=".75"/>';
  }

  function sunSVG() {
    var rays = '';
    var pts = [[84,50,96,50],[79,67,90,74],[67,79,74,90],[50,84,50,96],[33,79,26,90],[21,67,10,74],[16,50,4,50],[21,33,10,26],[33,21,26,10],[50,16,50,4],[67,21,74,10],[79,33,90,26]];
    for (var i = 0; i < pts.length; i++)
      rays += '<line x1="' + pts[i][0] + '" y1="' + pts[i][1] + '" x2="' + pts[i][2] + '" y2="' + pts[i][3] + '" stroke="#FFB703" stroke-width="7" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 100 100">' +
      '<g class="anim-spin-slow">' + rays + '</g>' +
      '<circle cx="50" cy="50" r="31" fill="#FFD93D" stroke="#F4A900" stroke-width="3.5"/>' +
      face(50, 48, 3.4, 13, true) + '</svg>';
  }

  function cloudSVG() {
    return '<svg viewBox="0 0 100 76">' +
      '<path d="M28 66 C14 66 9 50 21 44 C23 31 38 25 48 32 C56 21 75 25 79 40 C91 44 91 60 81 64 C77 70 66 71 57 69 L35 69 C31 69 28 66 28 66 Z" fill="#ffffff" stroke="#AEE3FF" stroke-width="3" stroke-linejoin="round"/>' +
      face(50, 48, 3, 11, true) + '</svg>';
  }

  function moonSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<path d="M47 9 A40 40 0 1 0 82 70 A34 34 0 1 1 47 9 Z" fill="#FFE9A8" stroke="#F4C95D" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M26 42 q5 -6 10 0" fill="none" stroke="#8a5a1d" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M28 56 q6 6 12 1" fill="none" stroke="#8a5a1d" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="21" cy="54" rx="5" ry="3.2" fill="#ffb3c7" opacity=".8"/>' +
      '<path d="M49 8 C37 4 25 11 22 22 C28 21 33 23 36 28 C39 19 43 12 49 8Z" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="21" cy="24" r="5.5" fill="#fff" stroke="#E55A7E" stroke-width="2"/>' +
      '<circle cx="80" cy="34" r="3" fill="#FFD93D"/><circle cx="88" cy="52" r="2.4" fill="#FFD93D"/>' +
      '</svg>';
  }

  function starSVG(fill) {
    fill = fill || '#FFD93D';
    return '<svg viewBox="0 0 100 100">' +
      '<polygon points="50,7 61,38 94,38 67,58 77,91 50,71 23,91 33,58 6,38 39,38" fill="' + fill + '" stroke="#F4A900" stroke-width="4" stroke-linejoin="round"/>' +
      face(50, 50, 3.2, 11, false) + '</svg>';
  }

  function rainbowSVG() {
    var cols = ['#FF6B6B', '#FF9F43', '#FFD93D', '#7ED491', '#6ECBFF', '#B388FF'];
    var out = '<svg viewBox="0 0 100 84">';
    for (var i = 0; i < cols.length; i++) {
      var r = 42 - i * 6.2;
      out += '<path d="M' + (50 - r) + ' 78 A' + r + ' ' + r + ' 0 0 1 ' + (50 + r) + ' 78" fill="none" stroke="' + cols[i] + '" stroke-width="6" stroke-linecap="round"/>';
    }
    out += '<ellipse cx="9" cy="78" rx="10" ry="6" fill="#fff" stroke="#AEE3FF" stroke-width="2"/>' +
           '<ellipse cx="91" cy="78" rx="10" ry="6" fill="#fff" stroke="#AEE3FF" stroke-width="2"/></svg>';
    return out;
  }

  function balloonSVG(color, dark) {
    return '<svg viewBox="0 0 100 112">' +
      '<path d="M50 5 C72 5 87 23 87 44 C87 65 65 79 50 79 C35 79 13 65 13 44 C13 23 28 5 50 5Z" fill="' + color + '" stroke="' + dark + '" stroke-width="3.5"/>' +
      '<ellipse cx="35" cy="31" rx="8" ry="13" fill="#fff" opacity=".5" transform="rotate(-18 35 31)"/>' +
      face(50, 44, 3.4, 12, false) +
      '<polygon points="43,79 57,79 50,90" fill="' + dark + '"/>' +
      '<path d="M50 90 q-7 7 0 13 q7 6 0 9" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  function birdSVG() {
    return '<svg viewBox="0 0 100 84">' +
      '<path d="M22 52 L6 44 L14 62 L8 66 L24 66Z" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="48" cy="56" rx="31" ry="25" fill="#FFB3C7" stroke="#E55A7E" stroke-width="3"/>' +
      '<ellipse cx="43" cy="63" rx="16" ry="13" fill="#FFF0F5"/>' +
      '<circle cx="70" cy="36" r="17" fill="#FFB3C7" stroke="#E55A7E" stroke-width="3"/>' +
      '<path d="M64 21 q-3 -8 -10 -9 M70 20 q0 -9 -5 -13 M76 21 q4 -8 11 -9" fill="none" stroke="#E55A7E" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M84 38 l9 3 -9 4Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="66" cy="33" r="3.2" fill="#5b3220"/><circle cx="67" cy="31.8" r="1" fill="#fff"/>' +
      '<path d="M38 52 q10 8 22 3 q-8 10 -20 6Z" fill="#FF8FAB" opacity=".85"/>' +
      '<path d="M42 82 v6 M52 82 v6" stroke="#E56F2E" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  function flowerSVG(petal, dark) {
    var centers = [[50,15],[70,26],[70,48],[50,59],[30,48],[30,26]];
    var out = '<svg viewBox="0 0 100 104">';
    for (var i = 0; i < centers.length; i++)
      out += '<circle cx="' + centers[i][0] + '" cy="' + centers[i][1] + '" r="14" fill="' + petal + '" stroke="' + dark + '" stroke-width="2.5"/>';
    out += '<path d="M50 66 C48 80 52 90 50 100" fill="none" stroke="#3da35d" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M50 86 q15 -11 24 -2 q-9 11 -24 2Z" fill="#7ED491" stroke="#3da35d" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="37" r="13" fill="#FFD93D" stroke="#F4A900" stroke-width="3"/>' +
      face(50, 34, 2, 7, false) + '</svg>';
    return out;
  }

  function grassSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<path d="M32 98 C30 72 22 58 10 46" fill="none" stroke="#57B96B" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M50 98 C50 66 46 50 38 34" fill="none" stroke="#3da35d" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M68 98 C72 70 82 56 92 46" fill="none" stroke="#57B96B" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M50 98 C54 78 58 68 66 58" fill="none" stroke="#7ED491" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="38" cy="33" r="5" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2"/>' +
      '<circle cx="92" cy="45" r="4" fill="#FFD93D" stroke="#F4A900" stroke-width="2"/></svg>';
  }

  function butterflySVG(c1, c2) {
    return '<svg viewBox="0 0 100 92">' +
      '<g class="wing-l" style="transform-box:fill-box"><ellipse cx="30" cy="36" rx="22" ry="15" fill="' + c1 + '" stroke="#ffffff" stroke-width="2.5" transform="rotate(-24 30 36)"/><ellipse cx="33" cy="62" rx="17" ry="12" fill="' + c2 + '" stroke="#ffffff" stroke-width="2.5" transform="rotate(22 33 62)"/></g>' +
      '<g class="wing-r" style="transform-box:fill-box"><ellipse cx="70" cy="36" rx="22" ry="15" fill="' + c1 + '" stroke="#ffffff" stroke-width="2.5" transform="rotate(24 70 36)"/><ellipse cx="67" cy="62" rx="17" ry="12" fill="' + c2 + '" stroke="#ffffff" stroke-width="2.5" transform="rotate(-22 67 62)"/></g>' +
      '<path d="M46 22 C40 12 32 8 26 8 M54 22 C60 12 68 8 74 8" fill="none" stroke="#8a5a44" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="25" cy="8" r="3.4" fill="#FFD93D"/><circle cx="75" cy="8" r="3.4" fill="#FFD93D"/>' +
      '<ellipse cx="50" cy="54" rx="7" ry="22" fill="#8a5a44"/>' +
      '<circle cx="50" cy="28" r="10" fill="#8a5a44"/>' +
      '<circle cx="46" cy="27" r="1.8" fill="#fff"/><circle cx="54" cy="27" r="1.8" fill="#fff"/></svg>';
  }

  function beeSVG() {
    return '<svg viewBox="0 0 100 92">' +
      '<g class="bee-wing" style="transform-box:fill-box"><ellipse cx="37" cy="31" rx="16" ry="9" fill="#DFF3FF" opacity=".95" stroke="#8EC9FF" stroke-width="2.5" transform="rotate(-24 37 31)"/></g>' +
      '<g class="bee-wing" style="transform-box:fill-box;animation-delay:.07s"><ellipse cx="64" cy="31" rx="16" ry="9" fill="#DFF3FF" opacity=".95" stroke="#8EC9FF" stroke-width="2.5" transform="rotate(24 64 31)"/></g>' +
      '<polygon points="15,58 5,52 6,65" fill="#8a5a44"/>' +
      '<ellipse cx="52" cy="58" rx="31" ry="25" fill="#FFD93D" stroke="#E8A020" stroke-width="3"/>' +
      '<path d="M37 41 C34 53 34 63 37 75 M52 35 C50 50 50 66 52 81 M67 41 C70 53 70 63 67 75" fill="none" stroke="#8a5a44" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M46 18 C42 9 34 5 28 5 M58 18 C62 9 70 5 76 5" fill="none" stroke="#8a5a44" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="52" cy="20" r="3" fill="#FFD93D"/>' +
      '<circle cx="76" cy="54" r="3" fill="#5b3220"/><path d="M73 62 q4 4 8 1" fill="none" stroke="#5b3220" stroke-width="2.5" stroke-linecap="round"/>' +
      '<ellipse cx="80" cy="63" rx="4.5" ry="3" fill="#ffb3c7" opacity=".85"/></svg>';
  }

  function treeSVG() {
    return '<svg viewBox="0 0 100 104">' +
      '<path d="M42 102 C44 82 45 68 44 54 L56 54 C55 68 56 82 58 102Z" fill="#B07D4F" stroke="#8a5a33" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M47 62 C38 54 32 48 30 40 M53 60 C62 52 68 47 71 39" fill="none" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M50 6 C66 6 77 18 75 33 C86 39 86 56 75 62 C71 75 56 79 46 71 C31 75 19 64 24 51 C11 43 16 24 29 20 C33 10 42 6 50 6Z" fill="#7ED491" stroke="#3da35d" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="27" cy="28" r="5" fill="#FF6B6B" stroke="#D64545" stroke-width="2"/><circle cx="63" cy="19" r="5" fill="#FF6B6B" stroke="#D64545" stroke-width="2"/><circle cx="74" cy="48" r="5" fill="#FF6B6B" stroke="#D64545" stroke-width="2"/><circle cx="28" cy="54" r="5" fill="#FF6B6B" stroke="#D64545" stroke-width="2"/><circle cx="66" cy="64" r="5" fill="#FF6B6B" stroke="#D64545" stroke-width="2"/>' +
      face(50, 40, 3.2, 12, true) + '</svg>';
  }

  function mushroomSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<path d="M37 54 L63 54 L67 86 C67 93 33 93 33 86Z" fill="#FFF3D6" stroke="#E8C98A" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M14 52 C14 25 33 10 50 10 C67 10 86 25 86 52 C69 59 31 59 14 52Z" fill="#FF6B6B" stroke="#D64545" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="36" cy="29" r="7" fill="#fff" opacity=".92"/><circle cx="61" cy="22" r="5" fill="#fff" opacity=".92"/><circle cx="69" cy="39" r="6" fill="#fff" opacity=".92"/>' +
      face(50, 68, 2.6, 9, false) + '</svg>';
  }

  function ladybugSVG() {
    return '<svg viewBox="0 0 100 92">' +
      '<ellipse cx="50" cy="58" rx="33" ry="28" fill="#FF6B6B" stroke="#C23B3B" stroke-width="3"/>' +
      '<path d="M50 34 L50 84" stroke="#8a2f2f" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="36" cy="52" r="5" fill="#5b3220"/><circle cx="64" cy="52" r="5" fill="#5b3220"/><circle cx="42" cy="70" r="4" fill="#5b3220"/><circle cx="59" cy="70" r="4" fill="#5b3220"/><circle cx="50" cy="60" r="4" fill="#5b3220"/>' +
      '<path d="M32 38 C38 24 62 24 68 38 C60 44 40 44 32 38Z" fill="#5b4a3f"/>' +
      '<circle cx="43" cy="34" r="3" fill="#fff"/><circle cx="57" cy="34" r="3" fill="#fff"/><circle cx="43" cy="34.5" r="1.5" fill="#33231a"/><circle cx="57" cy="34.5" r="1.5" fill="#33231a"/>' +
      '<path d="M42 27 C37 18 31 14 25 14 M58 27 C63 18 69 14 75 14" fill="none" stroke="#5b4a3f" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="24" cy="14" r="3" fill="#5b4a3f"/><circle cx="76" cy="14" r="3" fill="#5b4a3f"/></svg>';
  }

  function fishSVG(color, dark) {
    return '<svg viewBox="0 0 110 72">' +
      '<path d="M14 36 C30 12 58 5 78 17 L102 4 L96 36 L102 68 L78 55 C58 67 30 60 14 36Z" fill="' + color + '" stroke="' + dark + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M44 12 C40 26 40 46 44 60 M60 12 C56 26 56 46 60 60" fill="none" stroke="#ffffff" stroke-width="5" opacity=".45" stroke-linecap="round"/>' +
      '<path d="M52 20 q10 -8 18 -2 q-8 6 -18 2Z" fill="' + dark + '" opacity=".55"/>' +
      '<circle cx="32" cy="32" r="6" fill="#fff"/><circle cx="33" cy="33" r="3.2" fill="#33231a"/><circle cx="34.2" cy="31.6" r="1.1" fill="#fff"/>' +
      '<path d="M24 44 q5 5 11 3" fill="none" stroke="#6b3d1f" stroke-width="2.8" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="46" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/></svg>';
  }

  function jellySVG(color, dark) {
    return '<svg viewBox="0 0 100 104">' +
      '<path d="M34 58 q-7 10 -1 19 q5 8 1 15 M50 60 q-6 10 0 19 q6 8 0 15 M66 58 q7 10 1 19 q-5 8 -1 15" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M20 54 C20 25 35 11 50 11 C65 11 80 25 80 54 C69 61 31 61 20 54Z" fill="' + color + '" stroke="' + dark + '" stroke-width="3.5" stroke-linejoin="round" opacity=".94"/>' +
      '<ellipse cx="38" cy="28" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-18 38 28)"/>' +
      face(50, 42, 3.2, 11, true) + '</svg>';
  }

  function octopusSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<g fill="#B388FF" stroke="#8e5bd6" stroke-width="3"><circle cx="30" cy="66" r="9"/><circle cx="42" cy="70" r="9.5"/><circle cx="56" cy="70" r="9.5"/><circle cx="68" cy="66" r="9"/></g>' +
      '<path d="M24 58 C16 66 15 76 21 80 M76 58 C84 66 85 76 79 80" fill="none" stroke="#8e5bd6" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M23 60 C23 27 38 12 50 12 C62 12 77 27 77 60 C77 68 23 68 23 60Z" fill="#B388FF" stroke="#8e5bd6" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="36" cy="26" r="5" fill="#D9C2FF"/><circle cx="64" cy="20" r="4" fill="#D9C2FF"/><circle cx="70" cy="38" r="3.4" fill="#D9C2FF"/>' +
      function () {
        return '<circle cx="39" cy="46" r="8" fill="#fff"/><circle cx="61" cy="46" r="8" fill="#fff"/>' +
          '<circle cx="40" cy="47" r="4.4" fill="#4a2a6b"/><circle cx="62" cy="47" r="4.4" fill="#4a2a6b"/>' +
          '<circle cx="41.6" cy="45.2" r="1.5" fill="#fff"/><circle cx="63.6" cy="45.2" r="1.5" fill="#fff"/>' +
          '<path d="M43 60 q7 7 14 0" fill="none" stroke="#4a2a6b" stroke-width="3" stroke-linecap="round"/>' +
          '<ellipse cx="31" cy="57" rx="5.5" ry="3.8" fill="#ffb3c7"/><ellipse cx="69" cy="57" rx="5.5" ry="3.8" fill="#ffb3c7"/>';
      }() + '</svg>';
  }

  function starfishSVG(color, dark) {
    return '<svg viewBox="0 0 100 100">' +
      '<polygon points="50,8 61,36 90,37 67,55 76,85 50,68 24,85 33,55 10,37 39,36" fill="' + color + '" stroke="' + dark + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="26" r="3" fill="#fff" opacity=".8"/><circle cx="74" cy="46" r="3" fill="#fff" opacity=".8"/><circle cx="26" cy="46" r="3" fill="#fff" opacity=".8"/>' +
      face(50, 52, 2.8, 10, false) + '</svg>';
  }

  function bubbleSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<circle cx="50" cy="50" r="41" fill="rgba(170,225,255,0.35)" stroke="rgba(255,255,255,0.95)" stroke-width="4"/>' +
      '<ellipse cx="36" cy="33" rx="12" ry="8" fill="#fff" opacity=".85" transform="rotate(-24 36 33)"/>' +
      '<circle cx="64" cy="66" r="4" fill="#fff" opacity=".6"/></svg>';
  }

  function seaweedSVG() {
    return '<svg viewBox="0 0 100 118">' +
      '<path d="M30 116 C20 88 42 72 31 46 C24 30 34 18 38 6" fill="none" stroke="#2FA36B" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M54 116 C46 92 64 76 55 52 C49 36 58 24 62 12" fill="none" stroke="#57B96B" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M76 116 C70 94 84 82 78 62" fill="none" stroke="#2FA36B" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="38" cy="7" r="6" fill="#7ED491"/><circle cx="62" cy="13" r="5" fill="#7ED491"/></svg>';
  }

  function shellSVG() {
    return '<svg viewBox="0 0 100 92">' +
      '<path d="M16 78 C10 40 30 14 50 14 C70 14 90 40 84 78Z" fill="#FFD6E8" stroke="#E55A8F" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M50 78 L50 18 M50 78 L28 24 M50 78 L72 24 M50 78 L19 48 M50 78 L81 48" stroke="#E55A8F" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>' +
      '<rect x="30" y="72" width="40" height="12" rx="6" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2.5"/>' +
      face(50, 46, 2.4, 8, true) + '</svg>';
  }

  function coralSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<path d="M50 96 C50 70 48 54 44 40 M46 56 C36 50 28 42 26 32 M48 62 C58 54 66 48 72 38 M44 44 C40 34 40 26 44 18 M66 50 C68 40 74 34 82 32" fill="none" stroke="#FF8FAB" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="26" cy="30" r="7" fill="#FFB3C7"/><circle cx="44" cy="15" r="7" fill="#FFB3C7"/><circle cx="84" cy="31" r="7" fill="#FFB3C7"/><circle cx="73" cy="36" r="6" fill="#FFB3C7"/>' +
      '<circle cx="47" cy="80" r="12" fill="#FF8FAB"/>' + face(47, 76, 2.4, 8, false) + '</svg>';
  }

  function catSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<polygon points="26,40 20,12 46,26" fill="#FFC98A" stroke="#DE9A4E" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<polygon points="74,40 80,12 54,26" fill="#FFC98A" stroke="#DE9A4E" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<polygon points="28,34 25,19 40,27" fill="#FFB3C7"/><polygon points="72,34 75,19 60,27" fill="#FFB3C7"/>' +
      '<circle cx="50" cy="58" r="33" fill="#FFC98A" stroke="#DE9A4E" stroke-width="3.5"/>' +
      '<path d="M42 30 l-2 7 M50 28 v8 M58 30 l2 7" stroke="#DE9A4E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="56" rx="7.5" ry="9" fill="#fff"/><ellipse cx="62" cy="56" rx="7.5" ry="9" fill="#fff"/>' +
      '<circle cx="38" cy="57" r="4" fill="#5b3220"/><circle cx="62" cy="57" r="4" fill="#5b3220"/>' +
      '<circle cx="39.5" cy="55" r="1.4" fill="#fff"/><circle cx="63.5" cy="55" r="1.4" fill="#fff"/>' +
      '<path d="M46.5 66 h7 l-3.5 4z" fill="#FF8FAB"/>' +
      '<path d="M50 70 v3 M50 73 c-2 3 -6 3.5 -8.5 1.5 M50 73 c2 3 6 3.5 8.5 1.5" fill="none" stroke="#6b3d1f" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M14 64 L32 68 M16 76 L33 73 M86 64 L68 68 M84 76 L67 73" stroke="#B07D4F" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse cx="28" cy="72" rx="6" ry="4.2" fill="#ffb3c7" opacity=".8"/><ellipse cx="72" cy="72" rx="6" ry="4.2" fill="#ffb3c7" opacity=".8"/></svg>';
  }

  function rabbitSVG() {
    return '<svg viewBox="0 0 100 104">' +
      '<ellipse cx="35" cy="22" rx="9" ry="21" fill="#ffffff" stroke="#D9BFA8" stroke-width="3" transform="rotate(-9 35 22)"/>' +
      '<ellipse cx="65" cy="22" rx="9" ry="21" fill="#ffffff" stroke="#D9BFA8" stroke-width="3" transform="rotate(9 65 22)"/>' +
      '<ellipse cx="35" cy="24" rx="4.5" ry="14" fill="#FFC9D9" transform="rotate(-9 35 24)"/>' +
      '<ellipse cx="65" cy="24" rx="4.5" ry="14" fill="#FFC9D9" transform="rotate(9 65 24)"/>' +
      '<ellipse cx="50" cy="66" rx="32" ry="30" fill="#ffffff" stroke="#D9BFA8" stroke-width="3.5"/>' +
      '<circle cx="38" cy="62" r="3.6" fill="#5b3220"/><circle cx="62" cy="62" r="3.6" fill="#5b3220"/>' +
      '<circle cx="39.2" cy="60.6" r="1.2" fill="#fff"/><circle cx="63.2" cy="60.6" r="1.2" fill="#fff"/>' +
      '<path d="M46.5 70 h7 l-3.5 4z" fill="#FF8FAB"/>' +
      '<path d="M50 74 v3 M50 77 c-1.5 3 -5.5 4 -8 2 M50 77 c1.5 3 5.5 4 8 2" fill="none" stroke="#6b3d1f" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="46" y="79" width="8" height="10" rx="3" fill="#ffffff" stroke="#E8B4A0" stroke-width="2.2"/>' +
      '<ellipse cx="29" cy="74" rx="6" ry="4.2" fill="#ffb3c7" opacity=".85"/><ellipse cx="71" cy="74" rx="6" ry="4.2" fill="#ffb3c7" opacity=".85"/></svg>';
  }

  function bearSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<circle cx="23" cy="27" r="12" fill="#C98A5E" stroke="#A06A42" stroke-width="3.5"/>' +
      '<circle cx="77" cy="27" r="12" fill="#C98A5E" stroke="#A06A42" stroke-width="3.5"/>' +
      '<circle cx="23" cy="27" r="5.5" fill="#F5E0C3"/><circle cx="77" cy="27" r="5.5" fill="#F5E0C3"/>' +
      '<circle cx="50" cy="56" r="34" fill="#C98A5E" stroke="#A06A42" stroke-width="3.5"/>' +
      '<ellipse cx="50" cy="70" rx="16" ry="12" fill="#F5E0C3"/>' +
      '<ellipse cx="50" cy="64" rx="6.5" ry="4.8" fill="#5b3a29"/>' +
      '<path d="M50 69 v4 M50 73 c-3 4 -8 4.5 -11 1.5 M50 73 c3 4 8 4.5 11 1.5" fill="none" stroke="#5b3a29" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="37" cy="50" r="3.8" fill="#3c2415"/><circle cx="63" cy="50" r="3.8" fill="#3c2415"/>' +
      '<circle cx="38.3" cy="48.5" r="1.3" fill="#fff"/><circle cx="64.3" cy="48.5" r="1.3" fill="#fff"/>' +
      '<ellipse cx="28" cy="66" rx="6" ry="4.4" fill="#ffb3c7" opacity=".85"/><ellipse cx="72" cy="66" rx="6" ry="4.4" fill="#ffb3c7" opacity=".85"/></svg>';
  }

  function duckSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<ellipse cx="50" cy="66" rx="34" ry="25" fill="#FFD93D" stroke="#E8A020" stroke-width="3.5"/>' +
      '<ellipse cx="40" cy="68" rx="16" ry="11" fill="#F4C542" stroke="#E8A020" stroke-width="2.5" transform="rotate(-18 40 68)"/>' +
      '<ellipse cx="38" cy="90" rx="9" ry="4.5" fill="#FF8F3D" stroke="#E56F2E" stroke-width="2"/><ellipse cx="62" cy="90" rx="9" ry="4.5" fill="#FF8F3D" stroke="#E56F2E" stroke-width="2"/>' +
      '<circle cx="50" cy="36" r="21" fill="#FFD93D" stroke="#E8A020" stroke-width="3.5"/>' +
      '<path d="M44 17 q2 -7 8 -8 M52 16 q5 -6 10 -6" fill="none" stroke="#E8A020" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="43" rx="12" ry="6.5" fill="#FF8F3D" stroke="#E56F2E" stroke-width="2.5"/>' +
      '<path d="M40 43 h20" stroke="#E56F2E" stroke-width="2"/>' +
      '<circle cx="42" cy="31" r="3.4" fill="#5b3220"/><circle cx="58" cy="31" r="3.4" fill="#5b3220"/>' +
      '<circle cx="43.2" cy="29.6" r="1.1" fill="#fff"/><circle cx="59.2" cy="29.6" r="1.1" fill="#fff"/>' +
      '<ellipse cx="33" cy="41" rx="5" ry="3.4" fill="#ffb3c7" opacity=".85"/><ellipse cx="67" cy="41" rx="5" ry="3.4" fill="#ffb3c7" opacity=".85"/></svg>';
  }

  function elephantSVG() {
    return '<svg viewBox="0 0 100 100">' +
      '<ellipse cx="17" cy="52" rx="13" ry="18" fill="#A8BEE0" stroke="#8AA3CC" stroke-width="3"/>' +
      '<ellipse cx="83" cy="52" rx="13" ry="18" fill="#A8BEE0" stroke="#8AA3CC" stroke-width="3"/>' +
      '<ellipse cx="17" cy="52" rx="7" ry="11" fill="#FFC9D9"/><ellipse cx="83" cy="52" rx="7" ry="11" fill="#FFC9D9"/>' +
      '<circle cx="50" cy="52" r="34" fill="#B8C9E8" stroke="#8AA3CC" stroke-width="3.5"/>' +
      '<path d="M40 22 q4 -7 10 -8 M50 20 q1 -8 6 -11 M59 23 q6 -5 11 -4" fill="none" stroke="#8AA3CC" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M35 70 q-2 8 3 10 q2 -6 0 -10Z M65 70 q2 8 -3 10 q-2 -6 0 -10Z" fill="#fff" stroke="#dfe9f7" stroke-width="1.5"/>' +
      '<path d="M42 56 C39 74 44 90 54 91 C61 91 64 84 59 78 L52 83 C53 85 53 86 51 85 C46 82 45 70 47 58Z" fill="#B8C9E8" stroke="#8AA3CC" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M47 72 q4 3 9 1" fill="none" stroke="#8AA3CC" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="36" cy="48" r="3.8" fill="#33507a"/><circle cx="64" cy="48" r="3.8" fill="#33507a"/>' +
      '<circle cx="37.3" cy="46.5" r="1.3" fill="#fff"/><circle cx="65.3" cy="46.5" r="1.3" fill="#fff"/>' +
      '<ellipse cx="27" cy="62" rx="6" ry="4.4" fill="#FFC9D9" opacity=".9"/><ellipse cx="73" cy="62" rx="6" ry="4.4" fill="#FFC9D9" opacity=".9"/></svg>';
  }

  function owlSVG() {
    return '<svg viewBox="0 0 100 104">' +
      '<polygon points="30,30 24,11 43,19" fill="#57B96B" stroke="#2F8A4C" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="70,30 76,11 57,19" fill="#57B96B" stroke="#2F8A4C" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="50" cy="58" rx="33" ry="34" fill="#7ED491" stroke="#2F8A4C" stroke-width="3.5"/>' +
      '<ellipse cx="50" cy="68" rx="19" ry="21" fill="#FFF3D6"/>' +
      '<ellipse cx="21" cy="62" rx="9" ry="16" fill="#57B96B" stroke="#2F8A4C" stroke-width="2.5" transform="rotate(14 21 62)"/>' +
      '<ellipse cx="79" cy="62" rx="9" ry="16" fill="#57B96B" stroke="#2F8A4C" stroke-width="2.5" transform="rotate(-14 79 62)"/>' +
      '<circle cx="38" cy="46" r="9.5" fill="#fff"/><circle cx="62" cy="46" r="9.5" fill="#fff"/>' +
      '<circle cx="38" cy="47" r="5" fill="#3c2415"/><circle cx="62" cy="47" r="5" fill="#3c2415"/>' +
      '<circle cx="39.8" cy="44.8" r="1.7" fill="#fff"/><circle cx="63.8" cy="44.8" r="1.7" fill="#fff"/>' +
      '<path d="M45 56 h10 l-5 6z" fill="#FF9F43" stroke="#E56F2E" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M42 94 v5 M58 94 v5" stroke="#E56F2E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse cx="30" cy="58" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/><ellipse cx="70" cy="58" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/></svg>';
  }

  /* build one interactive object (outer=position/drag, swim=ambient, react=tap) */
  function obj(sound, react, style, swim, svg, extra, swimStyle) {
    return '<div class="obj" data-sound="' + sound + '" data-react="' + react + '" ' + (extra || '') +
      ' style="' + style + '"><div class="swim ' + (swim || 'anim-float') + '" ' +
      (swimStyle ? 'style="' + swimStyle + '"' : '') + '><div class="react">' + svg + '</div></div></div>';
  }

  function hillsLayer(fill1, fill2, h) {
    return '<div class="layer" data-depth="7" style="bottom:-2px;height:' + h + '">' +
      '<svg viewBox="0 0 1440 220" preserveAspectRatio="none" style="height:100%">' +
      '<path d="M0 130 C240 60 480 150 720 105 C960 60 1200 140 1440 90 L1440 220 L0 220Z" fill="' + fill1 + '"/>' +
      '<path d="M0 175 C260 120 520 195 780 155 C1040 115 1240 180 1440 145 L1440 220 L0 220Z" fill="' + fill2 + '"/>' +
      '</svg></div>';
  }

  /* ---------------- Worlds ---------------- */

  var SCENES = {

    sky: function () {
      var s = '<div class="layer" data-depth="4" style="bottom:-2px;height:24vh">' +
        '<svg viewBox="0 0 1440 220" preserveAspectRatio="none" style="height:100%">' +
        '<path d="M0 140 C260 60 520 160 780 105 C1040 55 1240 150 1440 95 L1440 220 L0 220Z" fill="#A9DF8E"/>' +
        '<path d="M0 182 C280 125 560 200 840 158 C1120 118 1280 185 1440 152 L1440 220 L0 220Z" fill="#7ED491"/>' +
        '<circle cx="180" cy="172" r="4" fill="#FF8FAB"/><circle cx="520" cy="192" r="4" fill="#FFD93D"/><circle cx="920" cy="178" r="4" fill="#FF8FAB"/><circle cx="1240" cy="196" r="4" fill="#FF9F43"/></svg></div>';

      s += obj('giggle', 'bounce', 'left:4%;top:10%;width:clamp(118px,25vmin,205px);z-index:5', 'anim-float', sunSVG(), 'data-special="sun" data-particle="★"');
      s += obj('lullaby', 'wiggle', 'left:73%;top:5%;width:clamp(88px,17vmin,145px);z-index:5', 'anim-float2', moonSVG(), 'data-special="moon" data-particle="Z"');
      s += obj('harp', 'pop', 'left:31%;top:30%;width:clamp(210px,50vmin,400px);z-index:2', 'anim-drift-slow', rainbowSVG(), 'data-special="rainbow" data-particle="★" data-drag-sound="harp"');

      s += obj('fluffy', 'squash', 'left:-3%;top:4%;width:clamp(130px,30vmin,240px);z-index:3', 'anim-drift', cloudSVG());
      s += obj('fluffy', 'squash', 'left:66%;top:33%;width:clamp(120px,27vmin,220px);z-index:3', 'anim-drift-slow', cloudSVG(), '', 'animation-delay:-6s');
      s += obj('fluffy', 'squash', 'left:6%;top:36%;width:clamp(100px,22vmin,180px);z-index:3', 'anim-drift', cloudSVG(), '', 'animation-delay:-9s');

      var starPos = [[30,7],[52,13],[86,26],[16,44],[63,4]];
      for (var i = 0; i < starPos.length; i++) {
        s += obj('sparkle', 'spin', 'left:' + starPos[i][0] + '%;top:' + starPos[i][1] + '%;width:clamp(46px,9vmin,72px);z-index:4',
          'anim-twinkle', starSVG(i % 2 ? '#FFB3C7' : '#FFD93D'), 'data-particle="★"', 'animation-delay:' + (i * 0.45) + 's');
      }

      s += obj('chirp', 'jump', 'left:44%;top:10%;width:clamp(86px,16vmin,135px);z-index:6', 'anim-fly', birdSVG(), 'data-particle="♪"');
      s += obj('squeak', 'squash', 'left:7%;top:52%;width:clamp(82px,15vmin,125px);z-index:6', 'anim-float', balloonSVG('#FF8FAB', '#E55A7E'), 'data-special="balloon" data-particle="♥" data-drag-sound="whoosh"');
      s += obj('squeak', 'squash', 'left:79%;top:46%;width:clamp(82px,15vmin,125px);z-index:6', 'anim-float2', balloonSVG('#6ECBFF', '#3a9ad6'), 'data-special="balloon" data-particle="★" data-drag-sound="whoosh"');
      s += obj('squeak', 'squash', 'left:56%;top:60%;width:clamp(70px,12vmin,105px);z-index:6', 'anim-float', balloonSVG('#FFD93D', '#E8A020'), 'data-special="balloon" data-particle="♥" data-drag-sound="whoosh"');
      return s;
    },

    garden: function () {
      var s = hillsLayer('#A9DF8E', '#7ED491', '30vh');
      s += '<div class="layer" data-depth="5" style="bottom:9vh;height:9vh;opacity:.9">' +
        '<svg viewBox="0 0 1440 90" preserveAspectRatio="none" style="height:100%">' +
        '<g fill="#FFF3D6" stroke="#E3C88F" stroke-width="3">' +
        '<rect x="60" y="18" width="17" height="72" rx="7"/><rect x="120" y="18" width="17" height="72" rx="7"/><rect x="180" y="18" width="17" height="72" rx="7"/>' +
        '<rect x="1130" y="18" width="17" height="72" rx="7"/><rect x="1190" y="18" width="17" height="72" rx="7"/><rect x="1250" y="18" width="17" height="72" rx="7"/></g>' +
        '<rect x="40" y="36" width="190" height="13" rx="6" fill="#FFF3D6" stroke="#E3C88F" stroke-width="3"/>' +
        '<rect x="1110" y="36" width="190" height="13" rx="6" fill="#FFF3D6" stroke="#E3C88F" stroke-width="3"/></svg></div>';

      s += obj('giggle', 'bounce', 'left:79%;top:4%;width:clamp(92px,18vmin,150px);z-index:5', 'anim-float', sunSVG(), 'data-special="sun" data-particle="★"');
      s += obj('fluffy', 'squash', 'left:36%;top:3%;width:clamp(120px,27vmin,220px);z-index:3', 'anim-drift-slow', cloudSVG());
      s += obj('rustle', 'wiggle', 'left:1%;top:16%;width:clamp(190px,42vmin,330px);z-index:4', 'anim-sway-soft', treeSVG(), 'data-special="tree" data-particle="✿" data-drag-sound="rustle"');

      s += obj('flutter', 'jump', 'left:50%;top:26%;width:clamp(84px,16vmin,135px);z-index:8', 'anim-fly', butterflySVG('#FF9F43', '#FFD93D'), 'data-particle="♪" data-drag-sound="flutter"');
      s += obj('flutter', 'jump', 'left:76%;top:38%;width:clamp(70px,13vmin,110px);z-index:8', 'anim-fly', butterflySVG('#B388FF', '#FF8FAB'), 'data-particle="♪" data-drag-sound="flutter"', 'animation-delay:-5s;animation-duration:13s');
      s += obj('buzz', 'spin', 'left:28%;top:34%;width:clamp(76px,14vmin,115px);z-index:8', 'anim-fly', beeSVG(), 'data-particle="♪" data-drag-sound="buzz"', 'animation-delay:-3s;animation-duration:9s');

      var flowers = [
        ['#FF8FAB', '#E55A7E', 7, 76, 0], ['#B388FF', '#8e5bd6', 25, 84, 1.2],
        ['#FF9F43', '#E56F2E', 47, 78, 2.1], ['#FF8FAB', '#E55A7E', 65, 86, .6],
        ['#FFD93D', '#E8A020', 83, 76, 1.7]
      ];
      for (var i = 0; i < flowers.length; i++) {
        s += obj('chime', 'bounce', 'left:' + flowers[i][2] + '%;top:' + flowers[i][3] + '%;width:clamp(74px,14vmin,118px);z-index:6',
          'anim-sway', flowerSVG(flowers[i][0], flowers[i][1]), 'data-particle="✿" data-drag-sound="chime"', 'animation-delay:' + flowers[i][4] + 's');
      }
      var grasses = [[35, 88], [57, 91], [74, 89]];
      for (var g = 0; g < grasses.length; g++) {
        s += obj('rustle', 'wiggle', 'left:' + grasses[g][0] + '%;top:' + grasses[g][1] + '%;width:clamp(80px,15vmin,125px);z-index:5',
          'anim-sway-soft', grassSVG(), 'data-particle="✿" data-drag-sound="rustle"', 'animation-delay:' + (g * 0.8) + 's');
      }
      s += obj('thud', 'squash', 'left:87%;top:66%;width:clamp(78px,14vmin,118px);z-index:7', 'anim-sway-soft', mushroomSVG(), 'data-particle="♥" data-drag-sound="thud"');
      s += obj('thud', 'squash', 'left:15%;top:60%;width:clamp(64px,11vmin,95px);z-index:7', 'anim-sway-soft', mushroomSVG(), 'data-particle="♥" data-drag-sound="thud"');
      s += obj('blip', 'jump', 'left:60%;top:64%;width:clamp(68px,12vmin,100px);z-index:7', 'anim-float', ladybugSVG(), 'data-particle="♪" data-drag-sound="blip"');
      return s;
    },

    ocean: function () {
      var s = '';
      /* animated surface waves (two speeds = gentle parallax) */
      var wavePath = '';
      for (var x = 0; x < 2880; x += 240) wavePath += ' Q' + (x + 60) + ' 6 ' + (x + 120) + ' 32 T' + (x + 240) + ' 32';
      s += '<div class="layer" data-depth="3" style="top:-6px;height:52px;left:0;right:0;overflow:hidden">' +
        '<svg viewBox="0 0 2880 44" preserveAspectRatio="none" style="width:200%;height:100%;animation:waveSlide 11s linear infinite">' +
        '<path d="M0 34' + wavePath + ' L2880 44 L0 44Z" fill="rgba(255,255,255,0.5)"/></svg></div>';
      s += '<div class="layer" data-depth="6" style="top:16px;height:42px;left:0;right:0;overflow:hidden;opacity:.7">' +
        '<svg viewBox="0 0 2880 40" preserveAspectRatio="none" style="width:200%;height:100%;animation:waveSlide 7s linear infinite reverse">' +
        '<path d="M0 28' + wavePath + ' L2880 40 L0 40Z" fill="rgba(255,255,255,0.35)"/></svg></div>';
      /* sun rays through the water */
      for (var r = 0; r < 3; r++) {
        s += '<div style="position:absolute;top:-4%;left:' + (18 + r * 26) + '%;width:70px;height:56%;' +
          'background:linear-gradient(180deg,rgba(255,255,220,.35),rgba(255,255,220,0));' +
          'transform:rotate(14deg);pointer-events:none;animation:pulseSoft ' + (4 + r) + 's ease-in-out infinite"></div>';
      }
      /* sandy floor */
      s += '<div class="layer" data-depth="6" style="bottom:-2px;height:17vh">' +
        '<svg viewBox="0 0 1440 180" preserveAspectRatio="none" style="height:100%">' +
        '<path d="M0 55 C320 15 640 80 960 45 C1180 22 1340 55 1440 40 L1440 180 L0 180Z" fill="#FFE3A3"/>' +
        '<circle cx="240" cy="120" r="10" fill="#F7CF7D"/><circle cx="700" cy="140" r="8" fill="#F7CF7D"/><circle cx="1100" cy="118" r="11" fill="#F7CF7D"/>' +
        '<path d="M420 128 q10 -14 22 -6 q-8 12 -20 10 q-4 -8 -2 -4Z" fill="#FFB3C7"/><path d="M960 138 q10 -14 22 -6 q-8 12 -20 10Z" fill="#FF9F43"/></svg></div>';

      s += obj('blip', 'squash', 'left:10%;top:13%;width:clamp(88px,16vmin,135px);z-index:5', 'anim-float', jellySVG('#B388FF', '#8e5bd6'), 'data-particle="●" data-drag-sound="bubble"');
      s += obj('blip', 'squash', 'left:81%;top:24%;width:clamp(74px,13vmin,112px);z-index:5', 'anim-float2', jellySVG('#FF8FAB', '#E55A7E'), 'data-particle="●" data-drag-sound="bubble"');

      s += obj('swim', 'jump', 'left:30%;top:18%;width:clamp(115px,22vmin,185px);z-index:6', 'anim-swim-r', fishSVG('#FF9F6E', '#E56F2E'), 'data-particle="♪" data-drag-sound="swim"');
      s += obj('swim', 'jump', 'left:56%;top:40%;width:clamp(105px,20vmin,170px);z-index:6', 'anim-swim', fishSVG('#FF8FAB', '#E55A7E'), 'data-particle="♪" data-drag-sound="swim"');
      s += obj('swim', 'jump', 'left:8%;top:50%;width:clamp(100px,19vmin,160px);z-index:6', 'anim-swim-r', fishSVG('#6ECBFF', '#3a9ad6'), 'data-particle="♪" data-drag-sound="swim"', 'animation-delay:-2s');
      s += obj('swim', 'jump', 'left:66%;top:64%;width:clamp(90px,17vmin,145px);z-index:6', 'anim-swim', fishSVG('#7ED491', '#3da35d'), 'data-particle="♪" data-drag-sound="swim"', 'animation-delay:-4s');

      s += obj('blip', 'wiggle', 'left:40%;top:56%;width:clamp(130px,25vmin,210px);z-index:7', 'anim-bob', octopusSVG(), 'data-special="octopus" data-particle="♥" data-drag-sound="bubble"');

      s += obj('bubble', 'pop', 'left:27%;top:38%;width:clamp(62px,11vmin,95px);z-index:8', 'anim-float', bubbleSVG(), 'data-special="bubble" data-particle="●" data-drag-sound="bubble"');
      s += obj('bubble', 'pop', 'left:68%;top:14%;width:clamp(52px,9vmin,78px);z-index:8', 'anim-float2', bubbleSVG(), 'data-special="bubble" data-particle="●" data-drag-sound="bubble"');
      s += obj('bubble', 'pop', 'left:88%;top:52%;width:clamp(66px,12vmin,100px);z-index:8', 'anim-float', bubbleSVG(), 'data-special="bubble" data-particle="●" data-drag-sound="bubble"');

      s += obj('splash', 'wiggle', 'left:2%;top:62%;width:clamp(70px,13vmin,110px);z-index:4', 'anim-sway', seaweedSVG(), 'data-particle="●" data-drag-sound="splash"');
      s += obj('splash', 'wiggle', 'left:90%;top:60%;width:clamp(70px,13vmin,110px);z-index:4', 'anim-sway', seaweedSVG(), 'data-particle="●" data-drag-sound="splash"', 'animation-delay:-1.4s');
      s += obj('sparkle', 'spin', 'left:9%;top:76%;width:clamp(76px,14vmin,118px);z-index:7', 'anim-sway-soft', starfishSVG('#FF9F6E', '#E56F2E'), 'data-particle="★" data-drag-sound="blip"');
      s += obj('sparkle', 'spin', 'left:76%;top:78%;width:clamp(64px,11vmin,96px);z-index:7', 'anim-sway-soft', starfishSVG('#FF8FAB', '#E55A7E'), 'data-particle="★" data-drag-sound="blip"', 'animation-delay:-1s');
      s += obj('chime', 'jump', 'left:30%;top:82%;width:clamp(72px,13vmin,110px);z-index:7', 'anim-float', shellSVG(), 'data-particle="♪" data-drag-sound="chime"');
      s += obj('blip', 'wiggle', 'left:58%;top:82%;width:clamp(82px,15vmin,125px);z-index:7', 'anim-sway-soft', coralSVG(), 'data-particle="♥" data-drag-sound="blip"');

      /* gently rising ambient bubbles (decor, fade out below the dock) */
      s += '<div id="ambientBubbles" style="position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3"></div>';
      return s;
    },

    animals: function () {
      var s = hillsLayer('#FFD9E8', '#A9DF8E', '26vh');
      s += '<div class="layer" data-depth="4" style="bottom:12vh;height:12vh;opacity:.95">' +
        '<svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="height:100%">' +
        '<g><circle cx="150" cy="80" r="9" fill="#FF8FAB"/><circle cx="150" cy="80" r="4" fill="#FFD93D"/>' +
        '<circle cx="620" cy="92" r="9" fill="#B388FF"/><circle cx="620" cy="92" r="4" fill="#FFD93D"/>' +
        '<circle cx="1050" cy="78" r="9" fill="#FF9F43"/><circle cx="1050" cy="78" r="4" fill="#FFD93D"/>' +
        '<path d="M150 88 v22 M620 100 v16 M1050 86 v24" stroke="#3da35d" stroke-width="5" stroke-linecap="round"/></g></svg></div>';

      s += obj('fluffy', 'squash', 'left:37%;top:2%;width:clamp(120px,27vmin,215px);z-index:3', 'anim-drift-slow', cloudSVG());
      s += obj('giggle', 'bounce', 'left:82%;top:3%;width:clamp(84px,16vmin,135px);z-index:5', 'anim-float', sunSVG(), 'data-special="sun" data-particle="★"');

      s += obj('meow', 'jump', 'left:3%;top:24%;width:clamp(128px,25vmin,205px);z-index:6', 'anim-float', catSVG(), 'data-special="animal" data-particle="♥" data-drag-sound="meow"');
      s += obj('squeak', 'jump', 'left:69%;top:20%;width:clamp(122px,24vmin,195px);z-index:6', 'anim-float2', rabbitSVG(), 'data-special="animal" data-particle="♥" data-drag-sound="squeak"');
      s += obj('quack', 'wiggle', 'left:38%;top:24%;width:clamp(118px,23vmin,190px);z-index:6', 'anim-float', duckSVG(), 'data-special="animal" data-particle="♪" data-drag-sound="quack"');
      s += obj('growl', 'squash', 'left:4%;top:56%;width:clamp(132px,26vmin,212px);z-index:6', 'anim-sway-soft', bearSVG(), 'data-special="animal" data-particle="♥" data-drag-sound="growl"');
      s += obj('trumpet', 'wiggle', 'left:60%;top:52%;width:clamp(150px,29vmin,240px);z-index:6', 'anim-float', elephantSVG(), 'data-special="animal" data-particle="♥" data-drag-sound="trumpet"');
      s += obj('chirp', 'jump', 'left:34%;top:58%;width:clamp(112px,22vmin,182px);z-index:6', 'anim-bob', owlSVG(), 'data-special="animal" data-particle="♪" data-drag-sound="chirp"');
      s += obj('flutter', 'jump', 'left:84%;top:44%;width:clamp(72px,13vmin,110px);z-index:8', 'anim-fly', butterflySVG('#FF8FAB', '#B388FF'), 'data-particle="♪" data-drag-sound="flutter"');
      return s;
    }
  };

  /* ---------------- Particles ---------------- */

  var PARTICLE_COLORS = {
    '★': ['#FFB703', '#FFD93D', '#FF8FAB', '#6ECBFF', '#B388FF'],
    '♥': ['#FF6B9D', '#FF8FAB', '#FF6B6B', '#FF9F43'],
    '♪': ['#6ECBFF', '#B388FF', '#7ED491', '#FF8FAB'],
    '●': ['#7FD4FF', '#A5E3FF', '#FFB3C7', '#ffffff'],
    '✿': ['#7ED491', '#FF8FAB', '#FFD93D', '#57B96B'],
    'Z': ['#B388FF', '#8EC9FF', '#FFB3C7']
  };

  function spawnParticles(cx, cy, opts) {
    opts = opts || {};
    var count = opts.count || 10;
    var chars = opts.chars || ['★'];
    var spread = opts.spread || 74;
    var rise = opts.rise || 46;
    var sizeMin = opts.sizeMin || 17, sizeMax = opts.sizeMax || 28;
    var rect = stage.getBoundingClientRect();
    if (fxLayer.childElementCount > 80) return;
    for (var i = 0; i < count; i++) {
      var ch = chars[(Math.random() * chars.length) | 0];
      var palette = PARTICLE_COLORS[ch] || ['#FFD93D'];
      var el = document.createElement('span');
      el.className = 'particle';
      el.textContent = ch;
      el.style.color = palette[(Math.random() * palette.length) | 0];
      el.style.fontSize = (sizeMin + Math.random() * (sizeMax - sizeMin)) + 'px';
      el.style.left = (cx - rect.left) + 'px';
      el.style.top = (cy - rect.top) + 'px';
      fxLayer.appendChild(el);
      var dx = (Math.random() - 0.5) * 2 * spread;
      var dy = (Math.random() - 0.75) * spread - rise * Math.random();
      var rot = (Math.random() - 0.5) * 200;
      var anim = el.animate([
        { transform: 'translate(-50%,-50%) scale(.35) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(1.25) rotate(' + rot.toFixed(0) + 'deg)', opacity: 0 }
      ], { duration: 750 + Math.random() * 450, easing: 'cubic-bezier(.17,.67,.35,1)' });
      (function (node, a) { a.onfinish = function () { node.remove(); }; })(el, anim);
    }
  }

  function spawnRing(cx, cy, color) {
    if (fxLayer.childElementCount > 80) return;
    var rect = stage.getBoundingClientRect();
    var el = document.createElement('span');
    el.className = 'particle ring';
    el.style.width = '22px'; el.style.height = '22px';
    el.style.borderColor = color || '#ffffff';
    el.style.left = (cx - rect.left) + 'px';
    el.style.top = (cy - rect.top) + 'px';
    fxLayer.appendChild(el);
    var anim = el.animate([
      { transform: 'translate(-50%,-50%) scale(.5)', opacity: .95 },
      { transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }
    ], { duration: 520, easing: 'ease-out' });
    anim.onfinish = function () { el.remove(); };
  }

  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }

  /* ---------------- Phoebi mascot ---------------- */

  var PHOEBI_DIR = 'assets/phoebi/';
  var EXPRESSIONS = ['senang', 'tertawa', 'jatuh_cinta', 'terkejut', 'malu', 'senang', 'usil', 'terharu', 'ngantuk'];
  var phoebiWrap = document.getElementById('phoebiWrap');
  var phoebiBody = document.getElementById('phoebiBody');
  var phoebiImg = document.getElementById('phoebiImg');
  var phoebiBubble = document.getElementById('phoebiBubble');
  var exprIndex = 0;
  var baseExpression = 'senang';
  var exprOverrideTimer = null;
  var lastPhoebiTap = 0;
  var loadedExpr = { senang: true };

  function setExpression(name) {
    if (loadedExpr[name]) { if (phoebiImg.getAttribute('src') !== PHOEBI_DIR + name + '.png') phoebiImg.src = PHOEBI_DIR + name + '.png'; return; }
    var probe = new Image();
    probe.onload = function () {
      loadedExpr[name] = true;
      phoebiImg.src = PHOEBI_DIR + name + '.png';
    };
    probe.onerror = function () { /* keep current face — never a broken image */ };
    probe.src = PHOEBI_DIR + name + '.png';
  }

  function preloadExpressions() {
    var names = ['tertawa', 'jatuh_cinta', 'terkejut', 'malu', 'usil', 'terharu', 'ngantuk', 'pusing', 'bingung'];
    names.forEach(function (n) {
      var im = new Image();
      im.onload = function () { loadedExpr[n] = true; };
      im.src = PHOEBI_DIR + n + '.png';
    });
  }

  function showExpressionTemp(name, ms) {
    setExpression(name);
    if (exprOverrideTimer) clearTimeout(exprOverrideTimer);
    exprOverrideTimer = setTimeout(function () { setExpression(baseExpression); }, ms || 1100);
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 800);
  }

  var bubbleSymbols = ['♥', '★', '♥', '★'];
  var bubbleIdx = 0;
  var bubbleTimer = null;

  function phoebiTap() {
    Audio.ensure();
    lastPhoebiTap = Date.now();
    exprIndex = (exprIndex + 1) % EXPRESSIONS.length;
    baseExpression = EXPRESSIONS[exprIndex];
    if (exprOverrideTimer) { clearTimeout(exprOverrideTimer); exprOverrideTimer = null; }
    setExpression(baseExpression);
    restartAnim(phoebiBody, 'is-jump');
    Audio.playPhoebiVoice();
    phoebiBubble.textContent = bubbleSymbols[bubbleIdx++ % bubbleSymbols.length];
    phoebiBubble.classList.add('show');
    if (bubbleTimer) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { phoebiBubble.classList.remove('show'); }, 1000);
    var c = centerOf(phoebiWrap);
    spawnParticles(c.x, c.y - c.h * 0.1, { count: 12, chars: ['♥', '★'], spread: 90 });
    if (navigator.vibrate) navigator.vibrate(14);
  }

  /* Phoebi idle life: blinking + the occasional happy hop (no sound). */
  setInterval(function () {
    if (document.hidden) return;
    restartAnim(phoebiBody, 'is-blink');
  }, 4200);

  setInterval(function () {
    if (document.hidden || !started) return;
    if (Date.now() - lastPhoebiTap > 11000) {
      restartAnim(phoebiBody, 'is-jump');
      showExpressionTemp(Math.random() < 0.5 ? 'usil' : 'terkejut', 1400);
    }
  }, 6000);

  /* ---------------- Tap & swipe engine ---------------- */

  var activePointers = new Map();

  function springBack(el, dx, dy) {
    var cur = el.style.transform;
    if (!cur) return;
    var anim = el.animate([
      { transform: cur },
      { transform: 'translate(0px,0px)' }
    ], { duration: 460, easing: 'cubic-bezier(.34,1.45,.64,1)' });
    anim.onfinish = function () { el.style.transform = ''; anim.cancel(); };
    setTimeout(function () {
      if (!el.isConnected) return;
      var busy = false;
      activePointers.forEach(function (s) { if (s.el === el) busy = true; });
      if (!busy) el.style.transform = '';
    }, 520);
  }

  function tapReaction(el) {
    Audio.playSfx(el.getAttribute('data-sound') || 'blip');
    var react = el.querySelector('.react');
    var cls = 'rw-' + (el.getAttribute('data-react') || 'bounce');
    if (react) restartAnim(react, cls);
    var c = centerOf(el);
    var sym = el.getAttribute('data-particle') || '★';
    var special = el.getAttribute('data-special') || '';

    if (special === 'bubble') {
      spawnRing(c.x, c.y, '#bfe9ff');
      spawnParticles(c.x, c.y, { count: 8, chars: ['●'], spread: 60, sizeMin: 12, sizeMax: 20 });
      el.classList.add('is-popped');
      if (react) {
        react.animate([
          { transform: 'scale(1.45)', opacity: 1 },
          { transform: 'scale(.2)', opacity: 0 }
        ], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      }
      setTimeout(function () {
        el.classList.remove('is-popped');
        if (react) {
          react.getAnimations().forEach(function (a) { a.cancel(); });
          react.animate([
            { transform: 'scale(.3)', opacity: .4 },
            { transform: 'scale(1.06)', opacity: 1 },
            { transform: 'scale(1)', opacity: 1 }
          ], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        }
      }, 1600);
    } else if (special === 'rainbow') {
      spawnParticles(c.x, c.y + c.h * 0.15, { count: 16, chars: ['★', '♥'], spread: c.w * 0.42, rise: -30, sizeMin: 16, sizeMax: 27 });
    } else if (special === 'moon') {
      spawnParticles(c.x + 14, c.y - 16, { count: 4, chars: ['Z'], spread: 34, rise: 60, sizeMin: 18, sizeMax: 26 });
      spawnParticles(c.x, c.y, { count: 8, chars: ['★'], spread: 80 });
    } else if (special === 'tree') {
      spawnParticles(c.x, c.y - c.h * 0.2, { count: 12, chars: ['✿', '●'], spread: c.w * 0.4, rise: -10 });
    } else if (special === 'animal') {
      spawnParticles(c.x, c.y - c.h * 0.15, { count: 10, chars: ['♥', '♪'], spread: 80 });
      showExpressionTemp('jatuh_cinta', 1200);
    } else if (special === 'sun') {
      spawnParticles(c.x, c.y, { count: 14, chars: ['★'], spread: 110 });
      showExpressionTemp('terkejut', 1000);
    } else if (special === 'octopus') {
      spawnParticles(c.x, c.y, { count: 10, chars: ['●', '♥'], spread: 85 });
      showExpressionTemp('malu', 1100);
    } else {
      spawnParticles(c.x, c.y, { count: 10, chars: [sym], spread: 76 });
    }
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function swipeRelease(el, dx, dy) {
    var special = el.getAttribute('data-special') || '';
    if (special === 'balloon' && dy < -70 && Math.abs(dy) > Math.abs(dx)) {
      /* swipe a balloon up — off it floats, then a fresh one drifts in */
      Audio.playSfx('whoosh');
      var cur = el.style.transform || 'translate(0,0)';
      el.classList.add('is-popped');
      var anim = el.animate([
        { transform: cur, opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + (-window.innerHeight * 1.15) + 'px) rotate(9deg)', opacity: 1, offset: .75 },
        { transform: 'translate(' + (dx + 30) + 'px,' + (-window.innerHeight * 1.25) + 'px) rotate(14deg)', opacity: 0 }
      ], { duration: 1700, easing: 'cubic-bezier(.4,0,.7,.4)' });
      showExpressionTemp('terkejut', 1200);
      var c = centerOf(el);
      spawnParticles(c.x, c.y, { count: 8, chars: ['★'], spread: 70 });
      setTimeout(function () {
        anim.cancel();
        el.style.transform = '';
        el.animate([
          { opacity: 0, transform: 'scale(.4)' },
          { opacity: 1, transform: 'scale(1.06)' },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        setTimeout(function () { el.classList.remove('is-popped'); }, 60);
      }, 1750);
      return;
    }
    if (Math.hypot(dx, dy) > 60) Audio.playSfx('boing');
    springBack(el, dx, dy);
  }

  function bindDraggable(el, isPhoebi) {
    el.addEventListener('pointerdown', function (e) {
      if (activePointers.has(e.pointerId)) return;
      Audio.ensure();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      activePointers.set(e.pointerId, {
        el: el, isPhoebi: !!isPhoebi,
        startX: e.clientX, startY: e.clientY,
        lastTrail: 0, moved: false, t: Date.now()
      });
    });

    el.addEventListener('pointermove', function (e) {
      var st = activePointers.get(e.pointerId);
      if (!st || st.el !== el) return;
      var dx = e.clientX - st.startX, dy = e.clientY - st.startY;
      if (!st.moved && Math.hypot(dx, dy) > 16) {
        st.moved = true;
        el.classList.add('is-dragging');
      }
      if (st.moved) {
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        var now = Date.now();
        if (now - st.lastTrail > 200) {
          st.lastTrail = now;
          if (isPhoebi) Audio.playSfx('whoosh');
          else Audio.playSfx(el.getAttribute('data-drag-sound') || 'whoosh');
          if (Math.random() < 0.6) spawnParticles(e.clientX, e.clientY, { count: 2, chars: ['★'], spread: 26, sizeMin: 12, sizeMax: 19 });
        }
      }
    });

    function finish(e, cancelled) {
      var st = activePointers.get(e.pointerId);
      if (!st || st.el !== el) return;
      activePointers.delete(e.pointerId);
      el.classList.remove('is-dragging');
      var dx = e.clientX - st.startX, dy = e.clientY - st.startY;
      var quick = Date.now() - st.t < 700;
      if (!cancelled && !st.moved && quick) {
        if (isPhoebi) phoebiTap();
        else tapReaction(el);
        return;
      }
      if (isPhoebi) {
        var fast = Math.abs(dx) > 130 || Math.abs(dy) > 130;
        if (!cancelled && fast) {
          Audio.playSfx('whoosh');
          restartAnim(phoebiBody, 'is-spin');
          showExpressionTemp('pusing', 1300);
        } else if (!cancelled && Math.hypot(dx, dy) > 60) {
          Audio.playSfx('boing');
        }
        springBack(el, dx, dy);
      } else {
        if (cancelled) springBack(el, dx, dy);
        else swipeRelease(el, dx, dy);
      }
    }

    el.addEventListener('pointerup', function (e) { finish(e, false); });
    el.addEventListener('pointercancel', function (e) { finish(e, true); });
  }

  /* Objects are rebuilt on every world switch, so their gestures are
     handled by delegation from the scene (bound once, works for the
     very first tap on every object). Pointer capture on the object
     keeps move/up events flowing here while a finger is down. */
  scene.addEventListener('pointerdown', function (e) {
    var objEl = e.target.closest ? e.target.closest('.obj') : null;
    if (!objEl || activePointers.has(e.pointerId)) return;
    e.preventDefault();
    Audio.ensure();
    try { objEl.setPointerCapture(e.pointerId); } catch (err) {}
    activePointers.set(e.pointerId, {
      el: objEl, isPhoebi: false,
      startX: e.clientX, startY: e.clientY,
      lastTrail: 0, moved: false, t: Date.now()
    });
  });

  scene.addEventListener('pointermove', function (e) {
    var st = activePointers.get(e.pointerId);
    if (!st || st.isPhoebi) return;
    var el = st.el;
    if (!el.isConnected) { activePointers.delete(e.pointerId); return; }
    var dx = e.clientX - st.startX, dy = e.clientY - st.startY;
    if (!st.moved && Math.hypot(dx, dy) > 16) {
      st.moved = true;
      el.classList.add('is-dragging');
    }
    if (st.moved) {
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var now = Date.now();
      if (now - st.lastTrail > 200) {
        st.lastTrail = now;
        Audio.playSfx(el.getAttribute('data-drag-sound') || 'whoosh');
        if (Math.random() < 0.6) spawnParticles(e.clientX, e.clientY, { count: 2, chars: ['★'], spread: 26, sizeMin: 12, sizeMax: 19 });
      }
    }
  });

  function finishScenePointer(e, cancelled) {
    var st = activePointers.get(e.pointerId);
    if (!st || st.isPhoebi) return;
    activePointers.delete(e.pointerId);
    var el = st.el;
    el.classList.remove('is-dragging');
    if (!el.isConnected) return;
    var dx = e.clientX - st.startX, dy = e.clientY - st.startY;
    var quick = Date.now() - st.t < 700;
    if (!cancelled && !st.moved && quick) { tapReaction(el); return; }
    if (cancelled) springBack(el, dx, dy);
    else swipeRelease(el, dx, dy);
  }
  scene.addEventListener('pointerup', function (e) { finishScenePointer(e, false); });
  scene.addEventListener('pointercancel', function (e) { finishScenePointer(e, true); });

  bindDraggable(phoebiWrap, true);

  /* gentle parallax on the background layers (mouse/finger drift) */
  var parallaxLayers = [];
  var parallaxTarget = { x: 0, y: 0 }, parallaxRaf = false;
  function applyParallax() {
    parallaxRaf = false;
    for (var i = 0; i < parallaxLayers.length; i++) {
      var d = parseFloat(parallaxLayers[i].getAttribute('data-depth') || '5');
      parallaxLayers[i].style.transform = 'translate3d(' + (parallaxTarget.x * d).toFixed(1) + 'px,' + (parallaxTarget.y * d * 0.45).toFixed(1) + 'px,0)';
    }
  }
  stage.addEventListener('pointermove', function (e) {
    if (activePointers.size) return;
    parallaxTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
    parallaxTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!parallaxRaf) { parallaxRaf = true; requestAnimationFrame(applyParallax); }
  });

  /* ---------------- Worlds & navigation ---------------- */

  var currentWorld = 'sky';
  var started = false;

  function spawnAmbientBubbles() {
    var holder = document.getElementById('ambientBubbles');
    if (!holder) return;
    for (var i = 0; i < 14; i++) {
      var b = document.createElement('span');
      b.className = 'ambient-bubble';
      var size = 9 + Math.random() * 18;
      b.style.width = size + 'px'; b.style.height = size + 'px';
      b.style.left = (3 + Math.random() * 92) + '%';
      b.style.bottom = '-34px';
      b.style.setProperty('--drift', ((Math.random() - 0.5) * 44) + 'px');
      b.style.animationDuration = (9 + Math.random() * 8) + 's';
      b.style.animationDelay = (-Math.random() * 16) + 's';
      holder.appendChild(b);
    }
  }

  function buildScene(id) {
    scene.innerHTML = SCENES[id]();
    if (id === 'ocean') spawnAmbientBubbles();
    parallaxLayers = Array.prototype.slice.call(scene.querySelectorAll('[data-depth]'));
    Audio.setWorld(id);
  }

  var dockBtns = document.querySelectorAll('.dock-btn');
  function switchWorld(id) {
    if (id === currentWorld || !SCENES[id]) return;
    currentWorld = id;
    dockBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-world') === id); });
    Audio.ensure();
    Audio.playSfx('whoosh');
    stage.classList.add('is-switching');
    showExpressionTemp('terkejut', 900);
    setTimeout(function () {
      stage.classList.remove('world-sky', 'world-garden', 'world-ocean', 'world-animals');
      stage.classList.add('world-' + id);
      buildScene(id);
      stage.classList.remove('is-switching');
      var r = stage.getBoundingClientRect();
      spawnParticles(r.left + r.width / 2, r.top + r.height * 0.4, { count: 16, chars: ['★', '♥'], spread: 150 });
    }, 230);
  }

  dockBtns.forEach(function (btn) {
    btn.addEventListener('click', function () { switchWorld(btn.getAttribute('data-world')); });
  });

  /* ---------------- Parent corner ---------------- */

  var parentBtn = document.getElementById('parentBtn');
  var parentPanel = document.getElementById('parentPanel');
  var holdTimer = null, openedByHold = false;

  function openParent() {
    syncParentUI();
    parentPanel.hidden = false;
  }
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
    if (e.detail === 0) openParent(); /* keyboard activation */
  });

  var muteToggle = document.getElementById('muteToggle');
  var musicToggle = document.getElementById('musicToggle');
  var voiceToggle = document.getElementById('voiceToggle');
  var volumeSlider = document.getElementById('volumeSlider');

  function setSwitch(el, on) { el.setAttribute('aria-checked', on ? 'true' : 'false'); }

  function syncParentUI() {
    var s = Audio.settings;
    setSwitch(muteToggle, !s.muted);
    setSwitch(musicToggle, s.music);
    setSwitch(voiceToggle, s.voice);
    volumeSlider.value = String(Math.round(s.volume * 100));
  }

  muteToggle.addEventListener('click', function () {
    Audio.ensure();
    var nowMuted = muteToggle.getAttribute('aria-checked') === 'true';
    Audio.setMuted(nowMuted);
    setSwitch(muteToggle, !nowMuted);
    if (!nowMuted) Audio.playSfx('sparkle');
  });
  musicToggle.addEventListener('click', function () {
    var on = musicToggle.getAttribute('aria-checked') !== 'true';
    Audio.ensure();
    Audio.setMusicEnabled(on);
    setSwitch(musicToggle, on);
  });
  voiceToggle.addEventListener('click', function () {
    var on = voiceToggle.getAttribute('aria-checked') !== 'true';
    Audio.setVoiceEnabled(on);
    setSwitch(voiceToggle, on);
    if (on) { Audio.ensure(); Audio.playPhoebiVoice(); }
  });
  volumeSlider.addEventListener('input', function () {
    Audio.ensure();
    Audio.setVolume(parseInt(volumeSlider.value, 10) / 100);
    setSwitch(muteToggle, !Audio.settings.muted);
  });

  document.getElementById('parentClose').addEventListener('click', closeParent);
  parentPanel.addEventListener('pointerdown', function (e) { if (e.target === parentPanel) closeParent(); });

  document.getElementById('menuBtn').addEventListener('click', function () {
    closeParent();
    showWorldMenu();
  });

  /* ---------------- Start screen ---------------- */

  var startScreen = document.getElementById('startScreen');
  var startPhoebi = document.getElementById('startPhoebi');
  var startImg = startPhoebi.querySelector('img');
  var worldMenu = document.getElementById('worldMenu');
  var openSensoryBtn = document.getElementById('openSensoryBtn');

  function showWorldMenu() {
    if (worldMenu) worldMenu.hidden = false;
    startScreen.hidden = true;
    startScreen.classList.remove('is-gone');
    Audio.pauseForMenu();
  }

  function hideWorldMenu() {
    if (!worldMenu || worldMenu.hidden) return;
    worldMenu.classList.add('is-gone');
    setTimeout(function () { worldMenu.hidden = true; worldMenu.classList.remove('is-gone'); }, 360);
  }

  function showStartScreen() {
    if (worldMenu) worldMenu.hidden = true;
    startScreen.hidden = false;
    requestAnimationFrame(function () { startScreen.classList.remove('is-gone'); });
    Audio.pauseForMenu();
  }

  function hideStartScreen() {
    startScreen.classList.add('is-gone');
    setTimeout(function () { startScreen.hidden = true; }, 500);
  }

  startPhoebi.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    Audio.ensure();
    startPhoebi.classList.remove('is-jump');
    void startPhoebi.offsetWidth;
    startPhoebi.classList.add('is-jump');
    Audio.playSfx('giggle');
    var probe = new Image();
    probe.onload = function () { loadedExpr.tertawa = true; startImg.src = PHOEBI_DIR + 'tertawa.png'; };
    probe.onerror = function () {};
    probe.src = PHOEBI_DIR + 'tertawa.png';
    setTimeout(function () {
      if (startScreen.classList.contains('is-gone')) {
        /* back in the world: her face lives on the stage mascot now */
      } else {
        startImg.src = PHOEBI_DIR + 'senang.png';
      }
    }, 1100);
  });

  function enterPhoebiWorld() {
    hideWorldMenu();
    Audio.resumeFromMenu(); /* creates/resumes the context inside the gesture */
    hideStartScreen();
    if (!started) {
      started = true;
      Audio.playPhoebiVoice(); /* Phoebi says hello */
      restartAnim(phoebiBody, 'is-jump');
      setTimeout(preloadExpressions, 600);
    } else {
      restartAnim(phoebiBody, 'is-jump');
    }
    var r = stage.getBoundingClientRect();
    spawnParticles(r.left + r.width / 2, r.top + r.height * 0.45, { count: 18, chars: ['★', '♥', '♪'], spread: 170 });
  }
  document.getElementById('playBtn').addEventListener('click', enterPhoebiWorld);
  if (openSensoryBtn) openSensoryBtn.addEventListener('click', enterPhoebiWorld);
  var homeMainMenuBtn = document.getElementById('homeMainMenuBtn');
  if (homeMainMenuBtn) homeMainMenuBtn.addEventListener('click', function () { showWorldMenu(); });
  var stageHomeBtn = document.getElementById('stageHomeBtn');
  if (stageHomeBtn) stageHomeBtn.addEventListener('click', function () { showWorldMenu(); });

  /* first-gesture audio unlock (autoplay policy) + no accidental menus */
  document.addEventListener('pointerdown', function () { if (started) Audio.ensure(); }, { passive: true });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------------- Boot ---------------- */

  buildScene('sky');
  syncParentUI();
  setTimeout(preloadExpressions, 1200); /* her other faces arrive quietly in the background */
})();
;
