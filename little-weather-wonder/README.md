# Little Weather Wonder – Goo Goo Gaga's Magical Weather World

A free-play **weather & nature sensory playground** for toddlers aged **12–24 months**,
served from its own route: **`/little-weather-wonder/`**. It is not a weather app and
not a game to win — there are no scores, timers, mistakes or game-over. Every touch is
a little magical discovery.

*Sentuh langit, jelajahi dunia!* (Touch the sky, explore the world!)

![Goo Goo Gaga](../gugu-gaga/assets/mascot/senang.png)

Goo Goo Gaga — the same mascot artwork as Gugu Gaga (`../gugu-gaga/assets/mascot/`, unmodified) — is always on screen: breathing, blinking, leaning toward the tapped element, hopping/spinning/waving, changing faces with the weather, and celebrating when three rainbow colors are found.

## The five weather worlds

| World | What children discover |
|---|---|
| ☀️ **Cerah (Sunny)** | Smiling sun with changing faces and glowing rays, bouncy clouds that can be pushed, blooming flowers, a chirping bird, butterflies and swaying grass |
| 🌧️ **Hujan (Rainy)** | A rain cloud that cycles gentle rain intensity (never thunder), tappable raindrops with ripples, splashy puddles, an umbrella that opens/closes, a hopping frog and a snail |
| 🌬️ **Angin (Windy)** | Swipe anywhere for a gust — leaves scatter in your swipe direction, trees sway, a windmill spins faster, clouds drift, the kite follows your finger, dandelion seeds float away |
| 🌈 **Pelangi (Rainbow)** | A big six-band rainbow — tap each color to light it up (Merah, Jingga, Kuning, Hijau, Biru, Ungu) with bells and a pot of gold, color-changing clouds, twinkling stars and magical flowers |
| 🌙 **Malam (Night)** | A sleepy smiling moon that glows, twinkling stars, fireflies that light up and follow swipes, clouds drifting across the moon, a sleeping bunny and a soft owl |

Transitions between worlds melt through a soft veil — clouds gather, rain eases,
leaves settle, stars appear. Night is deliberately calmer: slower motion, lower
music volume, softer sounds.

## Sound design

One central **AudioManager** (`js/audio.js`) with separate channels for **background
music**, **weather SFX/ambience** and **Indonesian narration**:

- Each world has its own looping BGM character — cheerful marimba (sunny), soft piano
  (rainy), gentle melodic bells (windy), sparkling chimes (rainbow), lullaby pads
  (night) — crossfaded through a soft dip on every world change, and ducked under narration.
- Rain and wind have continuous soft ambience loops (filtered noise); birdsong,
  crickets and sparkles are scheduled per world. No thunder, no sudden loud sounds.
- Narration is warm recorded Indonesian MP3 (`assets/voice/`: *“Matahari!”*,
  *“Hujan turun!”*, *“Titik, titik, titik!”*, *“Angin bertiup!”*, *“Pelangi!”*,
  colors, *“Bulan bersinar!”*, *“Bintang berkelap-kelip!”*) with an `id-ID`
  speech-synthesis fallback for every other phrase. A new tap stops the previous
  narration — phrases never stack.
- Goo Goo Gaga's signature vocal clip plays when she is tapped (synthesized giggle
  fallback); every element she reacts to still dances and changes face.
- Audio starts only after the first tap (browser autoplay rules), pauses when the tab
  hides, and every setting persists on the device.

## Parent Corner

Hold the small **⚙ (top-right) for 2 seconds** — toddlers can't open it by accident:

- master volume, background-music volume, sound-effects volume, narration volume,
- background music on/off, sound effects & ambience on/off, narration on/off,
- return to the Little Weather Wonder home, or open the **main menu** to switch worlds.

## Technical notes

- Plain HTML/CSS/JavaScript, no build step, no backend/login/database.
- GitHub Pages ready; all paths relative (safe inside a repository sub-path).
- **Tap & swipe only** — Pointer Events with a geometry-first hit-test (reliable
  during touch glissando even under implicit pointer capture); giant touch targets;
  clouds/kite/fireflies can be pushed around with forgiving clamps.
- Weather elements are absolutely-positioned triggers (never flex/grid children),
  and `prefers-reduced-motion` is respected for ambient loops.
- Modular: `js/data.js` (worlds, narration bank, SVG art), `js/audio.js`
  (central audio), `js/main.js` (world builders, tap/swipe/gust engine).

```
little-weather-wonder/
  index.html        home + play screens, dock, Parent Corner
  css/style.css
  js/data.js        worlds, phrases, all SVG weather art
  js/audio.js       central audio (BGM, ambience, narration)
  js/main.js        builders, interactions, transitions, mascot
  assets/voice/     recorded Indonesian narration clips
```
