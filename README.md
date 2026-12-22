# Phoebi Chubi – My Little World

A gentle **tap-and-swipe sensory play world** made for toddlers aged **1–2 years (12–24 months)**.
No scores, no timers, no levels, no failing — every touch makes something lovely happen.

The repository opens on a toddler-friendly **main menu** with three giant choices:
**Toddler Sensory World** (Phoebi Chubi, on this page), **My First Alphabet World**
(Gugu Gaga, at `/gugu-gaga/`) and **Little Musician** (Phoebi Chubi's Musical
Playground, at `/little-musician/`). Grown-ups can return to that menu from any game's
Parent Corner (hold ⚙ for 2 seconds).

![Phoebi Chubi](assets/phoebi/senang.png)

## How children play

There are only **two gestures** in the whole game:

- **Tap** any picture — it bounces, spins, wiggles or jumps, bursts into sparkles/hearts,
  and plays its own soft sound.
- **Swipe / drag** any picture — it follows the finger with a whoosh, then springs back
  with a boing. Swipe a balloon **up** and it floats away (a fresh one drifts back in).

Phoebi Chubi herself is always on screen, bottom-right. Tap her and she cycles through her
faces — laughing, in love, surprised, shy, sleepy… — and plays her signature voice clip.
She blinks, breathes and sways when idle, and every so often hops on her own to invite
little fingers over (visual only, never noisy).

## The four worlds

| World | Tap & swipe fun |
|---|---|
| ☀️ **Happy Sky** | giggling sun, drifting clouds, rainbow, twinkling stars, sleepy moon, balloons, bird |
| 🌸 **Little Garden** | apple tree, swaying flowers & grass, butterflies, a busy bee, mushrooms, ladybug |
| 🌊 **Ocean Friends** | swimming fish, jellyfish, octopus, starfish, poppable bubbles, seaweed, shell & coral |
| 🐱 **Animal Friends** | cat, rabbit, duck, bear, elephant and owl — each with its own gentle sound |

Backgrounds have layered parallax (hills, waves, fences, sand), ambient motion, and
per-world music + nature sounds (breeze, birdsong, waves, tiny bells).

## Sound design

All audio runs through one central manager (`js/audio.js`):

- **Background music** — soft original pentatonic loops, one melody per world, synthesized
  live with the Web Audio API (no audio files to download or break).
- **Sound effects** — every tap/swipe has its own synthesized sound (sparkle, bubble pop,
  chime, fluffy cloud, sun giggle, whoosh, meow, quack, …), voice-capped so sounds never pile up.
- **Ambient** — looping breeze/waves plus occasional birdsong, bells and bubble blips.
- **Phoebi's voice** — her clip is streamed lazily from
  `https://www.myinstants.com/media/sounds/phoebechubby.mp3` the first time she is tapped.
  If it cannot load (offline, hotlink blocked), a soft giggle-squeak plays instead and the
  game carries on — she never shows an error.

Audio starts only after the first tap (browser autoplay rules), pauses when the tab is
hidden, and all settings persist on the device.

## Parent Corner

Grown-ups: press and **hold the small ⚙ button (top-right) for 2 seconds** to open the
Parent Corner — toddlers can't trigger it by accident. There you can:

- mute / unmute all sound,
- turn background music on/off,
- adjust the volume,
- toggle Phoebi's voice clip,
- return to the menu screen.

## Technical notes

- Plain **HTML + CSS + JavaScript** — no build step, no backend, no login, no database.
- **GitHub Pages ready:** enable Pages on this repository (Deploy from branch) and the game
  runs as-is. All asset paths are relative, so it works from a repository sub-path too.
- Mobile-first and responsive (phones, tablets, desktop); Pointer Events for tap & swipe;
  large touch targets everywhere; reduced-motion friendly ambient animation.
- Artwork: Phoebi's expressions live in `assets/phoebi/` (transparent PNGs, cropped from the
  supplied stickers). Every other picture is inline SVG drawn in code — the whole game
  downloads in well under a megabyte plus Phoebi's faces, which lazy-load.

## Project structure

```
index.html          main world menu, start screen, dock navigation, Parent Corner
css/style.css       all styling & animation
js/audio.js         central Audio Manager (music / SFX / ambient / Phoebi voice)
js/main.js          the 4 worlds, SVG art, tap & swipe engine, particles, mascot
assets/phoebi/      Phoebi Chubi expression images
```

Made with love for little explorers. 💛


---

## Also in this repo: Gugu Gaga – My First Alphabet World

A second toddler game lives at the **`/gugu-gaga/`** route: alphabet A–Z and vowels AIUEO
through tap-and-swipe play, with a mascot, recorded Indonesian voice-over clips and
per-world music. See [`gugu-gaga/README.md`](gugu-gaga/README.md). The repo-root main menu opens all worlds with one giant tap. Inside
Phoebi Chubi, Gugu Gaga is also reachable from the Parent Corner (hold ⚙ for 2 seconds);
inside Gugu Gaga, grown-ups can return to the main menu from its Parent Corner — so
little hands can't wander off by accident.

## Also: Little Musician – Phoebi Chubi's Musical Playground

A third toddler game lives at the **`/little-musician/`** route: a free-play
tap-and-swipe music playground with a little piano, happy drums, a rainbow xylophone,
a magical music garden and a dance world — every touch plays real musical notes.
See [`little-musician/README.md`](little-musician/README.md).

## Also: Little Weather Wonder – Goo Goo Gaga's Magical Weather World

A fourth toddler game lives at the **`/little-weather-wonder/`** route: Goo Goo Gaga's
magical weather and nature sensory playground — sunny, rainy, windy, rainbow and night
worlds, with Indonesian narration and gentle weather sounds. Every touch is a little
discovery. See [`little-weather-wonder/README.md`](little-weather-wonder/README.md).

## Also: My Little Phoebi – Phoebi Chubi's Virtual Pet World

A fifth toddler game lives at the **`/my-little-phoebi/`** route: Phoebi Chubi's own
little house with six gentle rooms — living room, kitchen, bathroom, bedroom,
playroom, and a dress-up corner. Feed her, bathe her, dress her up, play with the
toys, and help her drift off to sleep with a soft lullaby. Care needs only ever
drift gently: Phoebi never gets sick or sad, and nothing is ever lost.
See [`my-little-phoebi/README.md`](my-little-phoebi/README.md).
