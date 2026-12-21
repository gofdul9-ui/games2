/* ============================================================
   Gugu Gaga – data layer (separate from UI logic on purpose)
   - LETTERS: A–Z with spoken name, Indonesian word, colours, art
   - VOWELS:  A I U E O mini-worlds (E differs: Es Krim)
   - mascotSVG(): Gugu Gaga, drawn in code (no downloads)
   Every object illustration is inline SVG with a kawaii face.
   ============================================================ */
(function () {
  'use strict';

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
      '<ellipse cx="' + (cx - 15) + '" cy="' + (cy + 6) + '" rx="5.5" ry="3.6" fill="#ffb3c7" opacity=".8"/>' +
      '<ellipse cx="' + (cx + 15) + '" cy="' + (cy + 6) + '" rx="5.5" ry="3.6" fill="#ffb3c7" opacity=".8"/>';
  }

  function leaf(x, y, rot, s) {
    return '<path d="M' + x + ' ' + y + ' q' + (14 * s) + ' ' + (-11 * s) + ' ' + (24 * s) + ' ' + (-2 * s) + ' q' + (-9 * s) + ' ' + (11 * s) + ' ' + (-24 * s) + ' ' + (2 * s) + 'Z" fill="#7ED491" stroke="#3da35d" stroke-width="2.5" stroke-linejoin="round" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
  }

  /* ---------- object illustrations ---------- */

  var ART = {

    apel: function () {
      return '<svg viewBox="0 0 100 104">' +
        '<path d="M50 26 C44 14 34 10 27 14 C20 18 20 30 27 34 C33 38 43 36 50 30 C57 36 67 38 73 34 C80 30 80 18 73 14 C66 10 56 14 50 26Z" fill="#FF5A5A" stroke="#D64545" stroke-width="3.5" stroke-linejoin="round" opacity="0"/>' +
        '<path d="M50 30 C40 16 18 20 16 42 C14 64 32 90 50 90 C68 90 86 64 84 42 C82 20 60 16 50 30Z" fill="#FF6B6B" stroke="#D64545" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<ellipse cx="34" cy="46" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(-14 34 46)"/>' +
        '<path d="M50 28 C50 18 54 12 60 8" fill="none" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>' +
        leaf(58, 12, -8, 1) +
        face(50, 56, 3.4, 12, false) + '</svg>';
    },

    bola: function () {
      return '<svg viewBox="0 0 100 100">' +
        '<clipPath id="bolaClip"><circle cx="50" cy="52" r="40"/></clipPath>' +
        '<circle cx="50" cy="52" r="40" fill="#ffffff"/>' +
        '<g clip-path="url(#bolaClip)">' +
        '<rect x="6" y="8" width="88" height="27" fill="#FF6B6B"/>' +
        '<rect x="6" y="35" width="88" height="30" fill="#ffffff"/>' +
        '<rect x="6" y="65" width="88" height="31" fill="#6ECBFF"/>' +
        '<rect x="6" y="90" width="88" height="10" fill="#FFD93D"/></g>' +
        '<circle cx="50" cy="52" r="40" fill="none" stroke="#8EC9FF" stroke-width="3.5"/>' +
        '<ellipse cx="36" cy="30" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-18 36 30)"/>' +
        face(50, 48, 3.4, 12, false) + '</svg>';
    },

    cicak: function () {
      return '<svg viewBox="0 0 114 88">' +
        '<path d="M90 46 C104 40 108 24 98 18 C90 13 82 21 86 29" fill="none" stroke="#57B96B" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M32 64 q-6 9 -14 10 M72 64 q3 9 10 12 M34 30 q-8 -6 -15 -5 M74 30 q6 -8 13 -9" fill="none" stroke="#3da35d" stroke-width="5.5" stroke-linecap="round"/>' +
        '<ellipse cx="56" cy="48" rx="37" ry="23" fill="#7ED491" stroke="#3da35d" stroke-width="3.5"/>' +
        '<ellipse cx="58" cy="56" rx="25" ry="12" fill="#CFF2B8" opacity=".8"/>' +
        '<circle cx="24" cy="44" r="17" fill="#7ED491" stroke="#3da35d" stroke-width="3.5"/>' +
        '<ellipse cx="14" cy="52" rx="9" ry="7.5" fill="#A9DF8E"/>' +
        '<circle cx="46" cy="38" r="6.5" fill="#A9DF8E"/><circle cx="64" cy="35" r="5" fill="#A9DF8E"/><circle cx="79" cy="42" r="5.5" fill="#A9DF8E"/>' +
        '<circle cx="18" cy="40" r="4.4" fill="#fff"/><circle cx="31" cy="38" r="4.4" fill="#fff"/>' +
        '<circle cx="18.5" cy="41" r="2.6" fill="#33231a"/><circle cx="31.5" cy="39" r="2.6" fill="#33231a"/>' +
        '<circle cx="19.4" cy="39.8" r="1" fill="#fff"/><circle cx="32.4" cy="37.8" r="1" fill="#fff"/>' +
        '<path d="M8 52 q5 4 11 2 M15 57 q4 2 6 5" fill="none" stroke="#2F8A4C" stroke-width="2.4" stroke-linecap="round"/>' +
        '<ellipse cx="10" cy="46" rx="4" ry="2.8" fill="#ffb3c7" opacity=".85"/></svg>';
    },

    domba: function () {
      var wool = '';
      var puffs = [[30,38,15],[48,28,16],[66,34,15],[76,50,14],[62,62,15],[42,64,15],[26,54,14],[50,48,17]];
      for (var i = 0; i < puffs.length; i++)
        wool += '<circle cx="' + puffs[i][0] + '" cy="' + puffs[i][1] + '" r="' + puffs[i][2] + '" fill="#ffffff" stroke="#D9C6E8" stroke-width="3"/>';
      return '<svg viewBox="0 0 104 100">' +
        '<path d="M36 78 v12 M62 78 v12" stroke="#8a5a44" stroke-width="6" stroke-linecap="round"/>' +
        wool +
        '<ellipse cx="73" cy="52" rx="13" ry="17" fill="#8a6a55" stroke="#6d4f3a" stroke-width="3"/>' +
        '<ellipse cx="66" cy="40" rx="9" ry="5" fill="#8a6a55" stroke="#6d4f3a" stroke-width="2.5" transform="rotate(-24 66 40)"/>' +
        '<ellipse cx="90" cy="40" rx="9" ry="5" fill="#8a6a55" stroke="#6d4f3a" stroke-width="2.5" transform="rotate(24 90 40)"/>' +
        '<circle cx="73" cy="48" r="2.8" fill="#fff"/><circle cx="84" cy="48" r="2.8" fill="#fff"/>' +
        '<path d="M74 60 q5 4 10 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' +
        '<ellipse cx="70" cy="58" rx="4.5" ry="3" fill="#ffb3c7" opacity=".85"/><ellipse cx="88" cy="58" rx="4.5" ry="3" fill="#ffb3c7" opacity=".85"/></svg>';
    },

    elang: function () {
      return '<svg viewBox="0 0 112 96">' +
        '<path d="M44 56 C28 34 14 28 6 34 C14 42 18 50 17 60 C27 62 38 60 46 62Z" fill="#8A6A9E" stroke="#6d4f7d" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M68 56 C84 34 98 28 106 34 C98 42 94 50 95 60 C85 62 74 60 66 62Z" fill="#8A6A9E" stroke="#6d4f7d" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M56 40 C42 40 36 54 38 68 C40 80 48 88 56 88 C64 88 72 80 74 68 C76 54 70 40 56 40Z" fill="#A98BC0" stroke="#6d4f7d" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<ellipse cx="56" cy="70" rx="12" ry="13" fill="#EFE6F7"/>' +
        '<circle cx="56" cy="27" r="18" fill="#ffffff" stroke="#C9B8DD" stroke-width="3"/>' +
        '<path d="M42 19 l9 3 M70 19 l-9 3" stroke="#6d4f7d" stroke-width="2.8" stroke-linecap="round"/>' +
        '<circle cx="49" cy="26" r="3.4" fill="#33231a"/><circle cx="63" cy="26" r="3.4" fill="#33231a"/>' +
        '<circle cx="50.2" cy="24.6" r="1.2" fill="#fff"/><circle cx="64.2" cy="24.6" r="1.2" fill="#fff"/>' +
        '<path d="M47 32 q9 7 18 0 q-3 12 -9 15 q-6 -3 -9 -15Z" fill="#FFB340" stroke="#E8890C" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M50 88 v6 M62 88 v6" stroke="#E8890C" stroke-width="4" stroke-linecap="round"/></svg>';
    },

    flamingo: function () {
      return '<svg viewBox="0 0 104 112">' +
        '<path d="M62 90 C62 78 62 70 60 64" fill="none" stroke="#FF8FAB" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M48 92 L48 66" stroke="#FF8FAB" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M40 90 h14 M60 90 h14" stroke="#E55A7E" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M30 62 C28 46 44 38 60 44 C74 49 78 60 70 68 C60 78 36 76 30 62Z" fill="#FF8FAB" stroke="#E55A7E" stroke-width="3.5"/>' +
        '<path d="M34 60 q12 -8 26 -2 q-10 9 -24 6Z" fill="#FFB3C7"/>' +
        '<path d="M64 48 C76 40 78 28 72 18" fill="none" stroke="#FF8FAB" stroke-width="11" stroke-linecap="round"/>' +
        '<circle cx="71" cy="16" r="11" fill="#FFB3C7" stroke="#E55A7E" stroke-width="3"/>' +
        '<path d="M80 14 q10 1 13 8 q-8 3 -14 -1Z" fill="#fff3cf" stroke="#E8A020" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="69" cy="14" r="2.8" fill="#33231a"/><circle cx="70" cy="13" r="1" fill="#fff"/>' +
        '<ellipse cx="64" cy="21" rx="4" ry="2.8" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    gajah: function () {
      return '<svg viewBox="0 0 100 100">' +
        '<ellipse cx="17" cy="52" rx="13" ry="18" fill="#A8BEE0" stroke="#8AA3CC" stroke-width="3"/>' +
        '<ellipse cx="83" cy="52" rx="13" ry="18" fill="#A8BEE0" stroke="#8AA3CC" stroke-width="3"/>' +
        '<ellipse cx="17" cy="52" rx="7" ry="11" fill="#FFC9D9"/><ellipse cx="83" cy="52" rx="7" ry="11" fill="#FFC9D9"/>' +
        '<circle cx="50" cy="52" r="34" fill="#B8C9E8" stroke="#8AA3CC" stroke-width="3.5"/>' +
        '<path d="M40 22 q4 -7 10 -8 M50 20 q1 -8 6 -11 M59 23 q6 -5 11 -4" fill="none" stroke="#8AA3CC" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M42 56 C39 74 44 90 54 91 C61 91 64 84 59 78 L52 83 C53 85 53 86 51 85 C46 82 45 70 47 58Z" fill="#B8C9E8" stroke="#8AA3CC" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M47 72 q4 3 9 1" fill="none" stroke="#8AA3CC" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="36" cy="48" r="3.8" fill="#33507a"/><circle cx="64" cy="48" r="3.8" fill="#33507a"/>' +
        '<circle cx="37.3" cy="46.5" r="1.3" fill="#fff"/><circle cx="65.3" cy="46.5" r="1.3" fill="#fff"/>' +
        '<ellipse cx="27" cy="62" rx="6" ry="4.4" fill="#FFC9D9" opacity=".9"/><ellipse cx="73" cy="62" rx="6" ry="4.4" fill="#FFC9D9" opacity=".9"/></svg>';
    },

    harimau: function () {
      return '<svg viewBox="0 0 100 100">' +
        '<polygon points="26,40 20,12 46,26" fill="#FF9F43" stroke="#E56F2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<polygon points="74,40 80,12 54,26" fill="#FF9F43" stroke="#E56F2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<polygon points="28,34 25,19 40,27" fill="#FFF3D6"/><polygon points="72,34 75,19 60,27" fill="#FFF3D6"/>' +
        '<circle cx="50" cy="58" r="33" fill="#FFB25E" stroke="#E56F2E" stroke-width="3.5"/>' +
        '<path d="M38 30 l3 8 M50 27 v9 M62 30 l-3 8 M24 48 l9 3 M76 48 l-9 3" stroke="#8a4a1d" stroke-width="4" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="70" rx="15" ry="11" fill="#FFF3D6"/>' +
        '<ellipse cx="50" cy="64" rx="6" ry="4.6" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2"/>' +
        '<path d="M50 69 v3 M50 72 c-3 4 -8 4.5 -11 1 M50 72 c3 4 8 4.5 11 1" fill="none" stroke="#6b3d1f" stroke-width="2.6" stroke-linecap="round"/>' +
        '<ellipse cx="38" cy="55" rx="7" ry="9" fill="#fff"/><ellipse cx="62" cy="55" rx="7" ry="9" fill="#fff"/>' +
        '<circle cx="38" cy="56" r="4" fill="#33231a"/><circle cx="62" cy="56" r="4" fill="#33231a"/>' +
        '<circle cx="39.5" cy="54" r="1.4" fill="#fff"/><circle cx="63.5" cy="54" r="1.4" fill="#fff"/>' +
        '<path d="M10 66 L30 70 M12 78 L31 74 M90 66 L70 70 M88 78 L69 74" stroke="#B07D4F" stroke-width="2.4" stroke-linecap="round"/></svg>';
    },

    ikan: function () {
      return '<svg viewBox="0 0 110 72">' +
        '<path d="M14 36 C30 12 58 5 78 17 L102 4 L96 36 L102 68 L78 55 C58 67 30 60 14 36Z" fill="#FF9F6E" stroke="#E56F2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M44 12 C40 26 40 46 44 60 M60 12 C56 26 56 46 60 60" fill="none" stroke="#ffffff" stroke-width="5" opacity=".45" stroke-linecap="round"/>' +
        '<path d="M52 20 q10 -8 18 -2 q-8 6 -18 2Z" fill="#E56F2E" opacity=".55"/>' +
        '<circle cx="32" cy="32" r="6" fill="#fff"/><circle cx="33" cy="33" r="3.2" fill="#33231a"/><circle cx="34.2" cy="31.6" r="1.1" fill="#fff"/>' +
        '<path d="M24 44 q5 5 11 3" fill="none" stroke="#6b3d1f" stroke-width="2.8" stroke-linecap="round"/>' +
        '<ellipse cx="38" cy="46" rx="5" ry="3.4" fill="#ffb3c7" opacity=".8"/>' +
        '<circle cx="10" cy="26" r="3.4" fill="rgba(255,255,255,.8)"/><circle cx="6" cy="16" r="2.4" fill="rgba(255,255,255,.8)"/></svg>';
    },

    jeruk: function () {
      return '<svg viewBox="0 0 100 100">' +
        '<circle cx="50" cy="58" r="36" fill="#FFB340" stroke="#E8890C" stroke-width="3.5"/>' +
        '<circle cx="36" cy="46" r="2.6" fill="#E8890C" opacity=".6"/><circle cx="62" cy="40" r="2.6" fill="#E8890C" opacity=".6"/><circle cx="58" cy="74" r="2.6" fill="#E8890C" opacity=".6"/><circle cx="40" cy="78" r="2.6" fill="#E8890C" opacity=".6"/>' +
        '<ellipse cx="36" cy="42" rx="9" ry="13" fill="#fff" opacity=".4" transform="rotate(-16 36 42)"/>' +
        '<path d="M50 24 C50 16 54 11 60 8" fill="none" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/>' +
        leaf(58, 13, -6, .95) +
        face(50, 58, 3.4, 12, false) + '</svg>';
    },

    kucing: function () {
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
    },

    lebah: function () {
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
    },

    mangga: function () {
      return '<svg viewBox="0 0 100 104">' +
        '<path d="M62 14 C78 24 84 44 76 62 C68 80 50 92 34 84 C18 76 14 56 24 40 C34 24 48 12 62 14Z" fill="#FFB340" stroke="#E8890C" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M62 14 C52 24 44 34 38 48 C50 44 60 34 64 20Z" fill="#FFD93D" opacity=".7"/>' +
        '<ellipse cx="38" cy="42" rx="8" ry="12" fill="#fff" opacity=".4" transform="rotate(-14 38 42)"/>' +
        '<path d="M60 14 C60 8 63 5 67 3" fill="none" stroke="#8a5a33" stroke-width="4.5" stroke-linecap="round"/>' +
        leaf(64, 8, -10, .9) +
        face(50, 58, 3.4, 12, false) + '</svg>';
    },

    nanas: function () {
      var cross = '';
      for (var i = 0; i < 3; i++) {
        cross += '<path d="M26 ' + (48 + i * 16) + ' q24 12 48 0" fill="none" stroke="#D9910D" stroke-width="3" stroke-linecap="round"/>';
      }
      return '<svg viewBox="0 0 100 110">' +
        '<path d="M50 30 C40 14 32 10 26 12 C32 20 36 28 38 36 M50 30 C52 12 48 4 42 0 M50 30 C60 14 68 10 74 12 C68 20 64 28 62 36 M50 30 C50 18 52 8 56 2" fill="none" stroke="#2F8A4C" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="68" rx="32" ry="38" fill="#FFD93D" stroke="#E8A020" stroke-width="3.5"/>' +
        cross +
        '<path d="M34 44 q16 10 32 0 M34 76 q16 10 32 0" fill="none" stroke="#D9910D" stroke-width="3" stroke-linecap="round"/>' +
        face(50, 66, 3.2, 11, false) + '</svg>';
    },

    obor: function () {
      return '<svg viewBox="0 0 100 112">' +
        '<path d="M38 52 L46 104 L54 104 L62 52Z" fill="#B07D4F" stroke="#8a5a33" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M43 66 h14 M45 80 h10 M47 94 h6" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M50 6 C62 20 70 30 68 42 C66 54 58 58 50 58 C42 58 34 54 32 42 C30 30 38 20 50 6Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M50 24 C58 33 61 39 60 46 C59 52 55 55 50 55 C45 55 41 52 40 46 C39 39 43 31 50 24Z" fill="#FFD93D"/>' +
        face(50, 40, 2.6, 8, true) +
        '<circle cx="24" cy="30" r="3" fill="#FFD93D"/><circle cx="78" cy="24" r="3.4" fill="#FF9F43"/><circle cx="82" cy="44" r="2.6" fill="#FFD93D"/></svg>';
    },

    pisang: function () {
      return '<svg viewBox="0 0 104 104">' +
        '<path d="M30 20 C26 46 38 70 62 80 C76 86 90 82 96 71 C82 63 66 63 52 51 C40 41 35 29 37 17Z" fill="#FFE066" stroke="#E8B90C" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M38 30 C42 50 54 64 70 70" fill="none" stroke="#E8B90C" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M31 19 q-4 -10 2 -16 q5 7 2 16Z" fill="#B07D4F" stroke="#8a5a33" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="46" cy="47" r="3.3" fill="#6b4a12"/><circle cx="62" cy="47" r="3.3" fill="#6b4a12"/>' +
        '<circle cx="47.2" cy="45.8" r="1.1" fill="#fff"/><circle cx="63.2" cy="45.8" r="1.1" fill="#fff"/>' +
        '<path d="M47 56 q7 6 14 0" fill="none" stroke="#6b4a12" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="38" cy="54" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/><ellipse cx="70" cy="54" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    queen: function () {
      return '<svg viewBox="0 0 100 104">' +
        '<path d="M20 34 L28 12 L42 26 L50 8 L58 26 L72 12 L80 34Z" fill="#FFD93D" stroke="#E8A020" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle cx="28" cy="10" r="4.5" fill="#FF6B8A"/><circle cx="50" cy="6" r="5" fill="#6ECBFF"/><circle cx="72" cy="10" r="4.5" fill="#FF6B8A"/>' +
        '<rect x="20" y="32" width="60" height="9" rx="4" fill="#FFB340" stroke="#E8A020" stroke-width="2.5"/>' +
        '<path d="M26 40 C26 66 34 84 50 84 C66 84 74 66 74 40Z" fill="#FFE3C9" stroke="#E8A020" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M26 44 C20 60 24 74 30 78 L34 58Z M74 44 C80 60 76 74 70 78 L66 58Z" fill="#FFB340" stroke="#E8890C" stroke-width="2.5" stroke-linejoin="round"/>' +
        face(50, 58, 3, 10, false) +
        
        '<circle cx="50" cy="47" r="3.4" fill="#FF6B8A" stroke="#E55A7E" stroke-width="1.6"/></svg>';
    },

    rusa: function () {
      return '<svg viewBox="0 0 104 104">' +
        '<path d="M36 30 C28 18 28 8 34 2 M40 22 C36 12 38 5 44 1 M68 30 C76 18 76 8 70 2 M64 22 C68 12 66 5 60 1" fill="none" stroke="#A0662C" stroke-width="4.5" stroke-linecap="round"/>' +
        '<ellipse cx="24" cy="40" rx="11" ry="6" fill="#DEB98A" stroke="#B07D4F" stroke-width="2.5" transform="rotate(-32 24 40)"/>' +
        '<ellipse cx="80" cy="40" rx="11" ry="6" fill="#DEB98A" stroke="#B07D4F" stroke-width="2.5" transform="rotate(32 80 40)"/>' +
        '<ellipse cx="52" cy="58" rx="27" ry="32" fill="#DEB98A" stroke="#B07D4F" stroke-width="3.5"/>' +
        '<ellipse cx="52" cy="72" rx="15" ry="13" fill="#FFF3D6"/>' +
        '<ellipse cx="52" cy="66" rx="6.5" ry="4.8" fill="#8a4a2a"/>' +
        '<path d="M52 71 v4 M52 75 c-3 4 -8 4.5 -11 1 M52 75 c3 4 8 4.5 11 1" fill="none" stroke="#6b3d1f" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="41" cy="52" r="3.4" fill="#33231a"/><circle cx="63" cy="52" r="3.4" fill="#33231a"/>' +
        '<circle cx="42.2" cy="50.6" r="1.2" fill="#fff"/><circle cx="64.2" cy="50.6" r="1.2" fill="#fff"/>' +
        '<circle cx="52" cy="44" r="3" fill="#fff"/><ellipse cx="34" cy="64" rx="5" ry="3.4" fill="#ffb3c7" opacity=".85"/><ellipse cx="70" cy="64" rx="5" ry="3.4" fill="#ffb3c7" opacity=".85"/></svg>';
    },

    sapi: function () {
      return '<svg viewBox="0 0 104 100">' +
        '<path d="M24 34 q-8 -10 -16 -7 q3 9 12 12Z M80 34 q8 -10 16 -7 q-3 9 -12 12Z" fill="#fff" stroke="#B8A08A" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M28 30 q-4 -12 4 -18 q6 8 3 16Z M76 30 q4 -12 -4 -18 q-6 8 -3 16Z" fill="#FFD9A8" stroke="#E8A020" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="52" cy="56" rx="32" ry="34" fill="#ffffff" stroke="#B8A08A" stroke-width="3.5"/>' +
        '<path d="M30 34 q10 -8 18 -2 q-6 8 -16 7Z" fill="#5b4a3f"/><circle cx="68" cy="74" r="6" fill="#5b4a3f" opacity=".85"/>' +
        '<ellipse cx="52" cy="74" rx="17" ry="13" fill="#FFC9D9" stroke="#E58AA8" stroke-width="2.5"/>' +
        '<circle cx="46" cy="74" r="2.6" fill="#b0305a"/><circle cx="58" cy="74" r="2.6" fill="#b0305a"/>' +
        '<path d="M44 84 q8 6 16 0" fill="none" stroke="#6b3d1f" stroke-width="2.8" stroke-linecap="round"/>' +
        '<circle cx="40" cy="50" r="3.6" fill="#33231a"/><circle cx="64" cy="50" r="3.6" fill="#33231a"/>' +
        '<circle cx="41.3" cy="48.5" r="1.2" fill="#fff"/><circle cx="65.3" cy="48.5" r="1.2" fill="#fff"/>' +
        '<ellipse cx="30" cy="62" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/><ellipse cx="74" cy="62" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    topi: function () {
      return '<svg viewBox="0 0 104 96">' +
        '<ellipse cx="52" cy="68" rx="45" ry="13" fill="#FFD93D" stroke="#E8A020" stroke-width="3.5"/>' +
        '<path d="M27 66 C27 40 38 24 52 24 C66 24 77 40 77 66Z" fill="#FF8FAB" stroke="#E55A7E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M28 56 C40 63 64 63 76 56 L77 66 C64 72 40 72 27 66Z" fill="#6ECBFF" stroke="#3a9ad6" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="52" cy="23" r="6" fill="#fff" stroke="#E55A7E" stroke-width="2.5"/>' +
        face(52, 42, 3.2, 11, false) + '</svg>';
    },

    ular: function () {
      return '<svg viewBox="0 0 112 88">' +
        '<path d="M18 66 C30 50 52 52 62 62 C72 72 84 70 92 58" fill="none" stroke="#57B96B" stroke-width="17" stroke-linecap="round"/>' +
        '<path d="M18 66 C30 50 52 52 62 62 C72 72 84 70 92 58" fill="none" stroke="#A9DF8E" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="95" cy="52" r="15" fill="#7ED491" stroke="#3da35d" stroke-width="3.5"/>' +
        '<path d="M106 50 q10 -2 13 -8" fill="none" stroke="#FF6B6B" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M108 46 l6 -4 M108 54 l6 3" stroke="#FF6B6B" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="91" cy="48" r="3.4" fill="#33231a"/><circle cx="101" cy="48" r="3.4" fill="#33231a"/>' +
        '<circle cx="92.2" cy="46.6" r="1.2" fill="#fff"/><circle cx="102.2" cy="46.6" r="1.2" fill="#fff"/>' +
        '<path d="M91 59 q5 5 10 0" fill="none" stroke="#2F6B3A" stroke-width="2.8" stroke-linecap="round"/>' +
        '<ellipse cx="84" cy="57" rx="4.5" ry="3" fill="#ffb3c7" opacity=".9"/><ellipse cx="108" cy="57" rx="4.5" ry="3" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    vas: function () {
      return '<svg viewBox="0 0 100 108">' +
        '<path d="M52 44 C52 32 50 24 44 16 M52 44 C58 34 66 28 74 26 M52 44 C48 34 40 28 32 26" fill="none" stroke="#3da35d" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="42" cy="14" r="10" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2.5"/><circle cx="76" cy="24" r="9" fill="#FFD93D" stroke="#E8A020" stroke-width="2.5"/><circle cx="30" cy="24" r="9" fill="#B388FF" stroke="#8e5bd6" stroke-width="2.5"/>' +
        '<circle cx="42" cy="14" r="4" fill="#FFD93D"/><circle cx="76" cy="24" r="3.6" fill="#FF9F43"/><circle cx="30" cy="24" r="3.6" fill="#FFE066"/>' +
        '<path d="M40 46 C34 58 32 68 36 80 C40 92 44 100 50 100 C56 100 60 92 64 80 C68 68 66 58 60 46 C54 42 46 42 40 46Z" fill="#8EC9FF" stroke="#5B9BD5" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<ellipse cx="40" cy="44" rx="20" ry="6" fill="#BFE3FF" stroke="#5B9BD5" stroke-width="3"/>' +
        face(50, 72, 3, 10, false) + '</svg>';
    },

    wortel: function () {
      return '<svg viewBox="0 0 100 110">' +
        '<path d="M38 26 C44 14 38 6 30 2 M50 24 C50 12 46 6 40 1 M62 26 C68 15 76 11 84 12" fill="none" stroke="#3da35d" stroke-width="6" stroke-linecap="round"/>' +
        leaf(58, 16, -14, 1) +
        '<path d="M28 34 C36 26 64 26 72 34 C78 52 66 82 50 102 C34 82 22 52 28 34Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M36 52 h13 M40 68 h13 M46 84 h10" stroke="#E56F2E" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="44" cy="40" r="3" fill="#33231a"/><circle cx="60" cy="40" r="3" fill="#33231a"/>' +
        '<path d="M45 50 q7 6 14 0" fill="none" stroke="#6b3d1f" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="48" rx="4.5" ry="3" fill="#ffb3c7" opacity=".9"/><ellipse cx="68" cy="48" rx="4.5" ry="3" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    xilofon: function () {
      var cols = ['#FF6B6B', '#FF9F43', '#FFD93D', '#7ED491', '#6ECBFF', '#B388FF', '#FF8FAB', '#FF6B6B'];
      var bars = '';
      for (var i = 0; i < 8; i++) {
        var w = 84 - i * 5, x = (100 - w) / 2, y = 26 + i * 8;
        bars += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" rx="5" fill="' + cols[i] + '" stroke="rgba(90,50,20,.35)" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 100 104">' +
        '<path d="M14 22 L86 22 L92 96 L8 96Z" fill="#C98A5E" stroke="#A06A42" stroke-width="3" stroke-linejoin="round" opacity=".35"/>' +
        bars +
        '<line x1="78" y1="18" x2="92" y2="44" stroke="#8a5a33" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="80" cy="16" r="7" fill="#FFD93D" stroke="#E8A020" stroke-width="2.5"/>' +
        '<circle cx="92" cy="46" r="6" fill="#FF8FAB" stroke="#E55A7E" stroke-width="2.5"/>' +
        face(50, 60, 2, 7, true) + '</svg>';
    },

    yoyo: function () {
      return '<svg viewBox="0 0 100 112">' +
        '<path d="M50 4 L26 58 M50 4 L74 58" stroke="#8a5a44" stroke-width="3" stroke-linecap="round" fill="none"/>' +
        '<circle cx="38" cy="10" r="5" fill="none" stroke="#8a5a44" stroke-width="3"/>' +
        '<circle cx="50" cy="72" r="34" fill="#FF6B8A" stroke="#E55A7E" stroke-width="3.5"/>' +
        '<circle cx="50" cy="72" r="22" fill="#FFB3C7"/>' +
        '<circle cx="50" cy="72" r="10" fill="#FFD93D" stroke="#E8A020" stroke-width="3"/>' +
        '<circle cx="41" cy="58" r="3.6" fill="#6b3220"/><circle cx="59" cy="58" r="3.6" fill="#6b3220"/><circle cx="42.3" cy="56.6" r="1.2" fill="#fff"/><circle cx="60.3" cy="56.6" r="1.2" fill="#fff"/><path d="M44 66 q6 6 12 0" fill="none" stroke="#6b3220" stroke-width="3" stroke-linecap="round"/><ellipse cx="33" cy="64" rx="5" ry="3.4" fill="#ff8fab"/><ellipse cx="67" cy="64" rx="5" ry="3.4" fill="#ff8fab"/></svg>';
    },

    zebra: function () {
      var stripes = '<path d="M25 32 q4 16 0 30 M79 32 q-4 16 0 30 M50 17 v11 M38 21 q2 6 1 11 M64 21 q-2 6 -1 11" fill="none" stroke="#4a3a30" stroke-width="6" stroke-linecap="round"/>';
      return '<svg viewBox="0 0 100 104">' +
        '<polygon points="30,28 24,8 42,16" fill="#fff" stroke="#8a7a68" stroke-width="3" stroke-linejoin="round"/>' +
        '<polygon points="70,28 76,8 58,16" fill="#fff" stroke="#8a7a68" stroke-width="3" stroke-linejoin="round"/>' +
        '<ellipse cx="50" cy="54" rx="30" ry="38" fill="#ffffff" stroke="#8a7a68" stroke-width="3.5"/>' +
        stripes +
        '<path d="M50 14 q4 -8 10 -9" fill="none" stroke="#4a3a30" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="78" rx="16" ry="13" fill="#FFE3EE" stroke="#E58AA8" stroke-width="2.5"/>' +
        '<circle cx="44" cy="77" r="2.8" fill="#b0305a"/><circle cx="56" cy="77" r="2.8" fill="#b0305a"/>' +
        '<circle cx="38" cy="48" r="3.6" fill="#33231a"/><circle cx="62" cy="48" r="3.6" fill="#33231a"/>' +
        '<circle cx="39.3" cy="46.5" r="1.2" fill="#fff"/><circle cx="63.3" cy="46.5" r="1.2" fill="#fff"/>' +
        '<ellipse cx="28" cy="62" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/><ellipse cx="72" cy="62" rx="5" ry="3.4" fill="#ffb3c7" opacity=".9"/></svg>';
    },

    eskrim: function () {
      return '<svg viewBox="0 0 100 114">' +
        '<path d="M64 14 q8 -10 16 -8 q-4 10 -14 12Z" fill="#7ED491" stroke="#3da35d" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="61" cy="21" r="7" fill="#FF5A76" stroke="#D6455A" stroke-width="2.5"/>' +
        '<circle cx="36" cy="56" r="19" fill="#FFD93D" stroke="#E8A020" stroke-width="3"/>' +
        '<circle cx="64" cy="56" r="19" fill="#7ED491" stroke="#3da35d" stroke-width="3"/>' +
        '<circle cx="50" cy="40" r="21" fill="#FFB3C7" stroke="#E55A7E" stroke-width="3.5"/>' +
        '<path d="M30 52 q20 10 40 0 l-4 10 q-16 6 -32 0Z" fill="#ffffff" opacity=".85"/>' +
        '<g stroke="#FF6B8A" stroke-width="3" stroke-linecap="round"><line x1="42" y1="30" x2="46" y2="35"/><line x1="56" y1="26" x2="58" y2="32"/><line x1="64" y1="36" x2="68" y2="40"/></g>' +
        face(50, 38, 3, 10, false) +
        '<path d="M32 66 L50 108 L68 66 C58 60 42 60 32 66Z" fill="#F2B25C" stroke="#D98E2B" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M38 74 l24 12 M62 74 L38 86 M44 64 l10 20 M56 64 L46 84" stroke="#D98E2B" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></svg>';
    }
  };

  /* ---------- Gugu Gaga mascot ---------- */

  function mascotSVG() {
    return '<svg viewBox="0 0 120 126" class="gg-svg">' +
      '<g class="gg-arm gg-arm-l"><ellipse cx="22" cy="82" rx="13" ry="9" fill="#3EC6B0" stroke="#2A9A88" stroke-width="3" transform="rotate(28 22 82)"/></g>' +
      '<g class="gg-arm gg-arm-r"><ellipse cx="98" cy="82" rx="13" ry="9" fill="#3EC6B0" stroke="#2A9A88" stroke-width="3" transform="rotate(-28 98 82)"/></g>' +
      '<ellipse cx="42" cy="116" rx="13" ry="6" fill="#FF9F43" stroke="#E56F2E" stroke-width="2.5"/>' +
      '<ellipse cx="78" cy="116" rx="13" ry="6" fill="#FF9F43" stroke="#E56F2E" stroke-width="2.5"/>' +
      '<ellipse cx="60" cy="74" rx="42" ry="44" fill="#5ED6C0" stroke="#2A9A88" stroke-width="4"/>' +
      '<ellipse cx="60" cy="88" rx="25" ry="26" fill="#E8FFF8"/>' +
      '<path d="M52 34 q-2 -12 -10 -16 M60 32 q0 -13 -4 -19 M68 34 q3 -12 11 -15" fill="none" stroke="#2A9A88" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="40" cy="16" r="4.5" fill="#FFD93D"/><circle cx="56" cy="12" r="4.5" fill="#FF8FAB"/><circle cx="72" cy="15" r="4.5" fill="#FFD93D"/>' +
      '<g class="gg-eye"><ellipse cx="45" cy="62" rx="8" ry="10" fill="#fff"/><circle cx="46" cy="64" r="5" fill="#33231a"/><circle cx="47.8" cy="61.5" r="1.8" fill="#fff"/></g>' +
      '<g class="gg-eye"><ellipse cx="75" cy="62" rx="8" ry="10" fill="#fff"/><circle cx="76" cy="64" r="5" fill="#33231a"/><circle cx="77.8" cy="61.5" r="1.8" fill="#fff"/></g>' +
      '<path d="M54 76 q6 -5 12 0 q-2 7 -6 7 q-4 0 -6 -7Z" fill="#FF9F43" stroke="#E56F2E" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M50 88 q10 8 20 0" fill="none" stroke="#2A6B5E" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="80" rx="8" ry="5" fill="#FFB3C7" opacity=".9"/><ellipse cx="82" cy="80" rx="8" ry="5" fill="#FFB3C7" opacity=".9"/>' +
      '<path d="M60 104 q-5 4 -9 1 M60 104 q5 4 9 1" fill="none" stroke="#2A9A88" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- data ---------- */

  /* say = how the letter name sounds in Indonesian */
  var LETTERS = [
    { l: 'A', say: 'A',   word: 'Apel',     svg: 'apel',     color: '#F2546B', bg: ['#FFE3E8', '#FFF6EC'], anim: 'float' },
    { l: 'B', say: 'Be',  word: 'Bola',     svg: 'bola',     color: '#E85D5D', bg: ['#FFE0D6', '#FFF3E0'], anim: 'bounce-soft' },
    { l: 'C', say: 'Ce',  word: 'Cicak',    svg: 'cicak',    color: '#4DA85F', bg: ['#DFF5D8', '#F4FFE8'], anim: 'sway' },
    { l: 'D', say: 'De',  word: 'Domba',    svg: 'domba',    color: '#9B7ED9', bg: ['#EAE0FF', '#F7F0FF'], anim: 'float' },
    { l: 'E', say: 'E',   word: 'Elang',    svg: 'elang',    color: '#7A5CA8', bg: ['#E4DCFF', '#F2EEFF'], anim: 'float' },
    { l: 'F', say: 'Ef',  word: 'Flamingo', svg: 'flamingo', color: '#F2709C', bg: ['#FFDFF0', '#FFF0F7'], anim: 'sway-soft' },
    { l: 'G', say: 'Ge',  word: 'Gajah',    svg: 'gajah',    color: '#6C8FC7', bg: ['#DCEBFF', '#EFF6FF'], anim: 'float' },
    { l: 'H', say: 'Ha',  word: 'Harimau',  svg: 'harimau',  color: '#E8890C', bg: ['#FFE8C9', '#FFF6E6'], anim: 'bounce-soft' },
    { l: 'I', say: 'I',   word: 'Ikan',     svg: 'ikan',     color: '#E07B39', bg: ['#FFE1CC', '#FFF3E4'], anim: 'swim' },
    { l: 'J', say: 'Je',  word: 'Jeruk',    svg: 'jeruk',    color: '#F29B0C', bg: ['#FFEBC2', '#FFF8E6'], anim: 'float' },
    { l: 'K', say: 'Ka',  word: 'Kucing',   svg: 'kucing',   color: '#E8A24A', bg: ['#FFEED6', '#FFFBF0'], anim: 'bounce-soft' },
    { l: 'L', say: 'El',  word: 'Lebah',    svg: 'lebah',    color: '#D9A40B', bg: ['#FFF3B8', '#FFFBDC'], anim: 'fly' },
    { l: 'M', say: 'Em',  word: 'Mangga',   svg: 'mangga',   color: '#F2B705', bg: ['#FFEEB3', '#FFFBDE'], anim: 'float' },
    { l: 'N', say: 'En',  word: 'Nanas',    svg: 'nanas',    color: '#D9A40B', bg: ['#FFF0B0', '#FFFBDC'], anim: 'sway' },
    { l: 'O', say: 'O',   word: 'Obor',     svg: 'obor',     color: '#E8782E', bg: ['#FFE3C2', '#FFF4E0'], anim: 'float' },
    { l: 'P', say: 'Pe',  word: 'Pisang',   svg: 'pisang',   color: '#E3B505', bg: ['#FFF3B8', '#FFFBDC'], anim: 'sway' },
    { l: 'Q', say: 'Ki',  word: 'Queen',    svg: 'queen',    color: '#B388FF', bg: ['#EADFFF', '#F7F1FF'], anim: 'float' },
    { l: 'R', say: 'Er',  word: 'Rusa',     svg: 'rusa',     color: '#B07D4F', bg: ['#FFEEDB', '#FFF8EE'], anim: 'bounce-soft' },
    { l: 'S', say: 'Es',  word: 'Sapi',     svg: 'sapi',     color: '#8FA8BF', bg: ['#E2EEF7', '#F4FAFF'], anim: 'float' },
    { l: 'T', say: 'Te',  word: 'Topi',     svg: 'topi',     color: '#F2546B', bg: ['#FFDDE6', '#FFF2F5'], anim: 'sway-soft' },
    { l: 'U', say: 'U',   word: 'Ular',     svg: 'ular',     color: '#4DA85F', bg: ['#DFF5D8', '#F4FFE8'], anim: 'sway' },
    { l: 'V', say: 'Ve',  word: 'Vas',      svg: 'vas',      color: '#5B9BD5', bg: ['#D9EEFF', '#F0F8FF'], anim: 'float' },
    { l: 'W', say: 'We',  word: 'Wortel',   svg: 'wortel',   color: '#E8782E', bg: ['#FFE3C2', '#FFF4E0'], anim: 'bounce-soft' },
    { l: 'X', say: 'Eks', word: 'Xilofon',  svg: 'xilofon',  color: '#E55A7E', bg: ['#FFDCE8', '#FFF2F6'], anim: 'wiggle' },
    { l: 'Y', say: 'Ye',  word: 'Yoyo',     svg: 'yoyo',     color: '#4AA8E0', bg: ['#D6F0FF', '#EFF9FF'], anim: 'sway' },
    { l: 'Z', say: 'Zet', word: 'Zebra',    svg: 'zebra',    color: '#6B5B4B', bg: ['#EDE8E2', '#FAF7F2'], anim: 'float' }
  ];

  /* Vowel mini-worlds. E uses Es Krim here (Elang in the A–Z mode). */
  var VOWELS = [
    { l: 'A', say: 'A', word: 'Apel',    svg: 'apel',   theme: 'apple',    color: '#F2546B', bg: ['#FFD9E2', '#FFF3E6'] },
    { l: 'I', say: 'I', word: 'Ikan',    svg: 'ikan',   theme: 'ocean',    color: '#E07B39', bg: ['#AEE7FF', '#E8FBFF'] },
    { l: 'U', say: 'U', word: 'Ular',    svg: 'ular',   theme: 'garden',   color: '#4DA85F', bg: ['#CFF2B8', '#F2FFE4'] },
    { l: 'E', say: 'E', word: 'Es krim', svg: 'eskrim', theme: 'icecream', color: '#B388FF', bg: ['#EADFFF', '#FFF0F7'] },
    { l: 'O', say: 'O', word: 'Obor',    svg: 'obor',   theme: 'torch',    color: '#E8782E', bg: ['#FFDFB5', '#FFF1DC'] }
  ];

  window.GG_DATA = { LETTERS: LETTERS, VOWELS: VOWELS, ART: ART, mascotSVG: mascotSVG };
})();
