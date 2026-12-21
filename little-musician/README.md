# Little Musician – Phoebi Chubi's Musical Playground

A free-play **tap-and-swipe music playground** for toddlers aged **12–24 months**,
served from its own route: **`/little-musician/`**. It is not a rhythm game — there are
no scores, timers, mistakes or game-over. Every touch makes music.

![Phoebi Chubi](../assets/phoebi/senang.png)

## Play · Tap · Make Music!

Phoebi Chubi greets your child on the home screen (tap her — she laughs, dances and
plays her signature sound). Three giant doors lead in:

- **Play Music** → Little Piano
- **Instrument World** → Happy Drums (xylophone & garden are one tap away on the dock)
- **Music & Dance** → Phoebi takes the stage

### The five worlds

| World | What children discover |
|---|---|
| 🎹 **Little Piano** | 8 giant rainbow step-pads in two rows of four (C4–C5) — rising dots show the pitch staircase; tap or swipe for glissando melodies |
| 🥁 **Happy Drums** | Big drum, bongos, hand drum, tambourine and a gentle cymbal — swipe the skins for soft rolls |
| 🌈 **Rainbow Xylophone** | 8 graduated ladder bars (C5–C6) with glowing pegs and mallets — in landscape they stand side-by-side; in portrait they fold into two rows of four |
| 🌸 **Magical Music Garden** | Singing flowers, a chime star, bell tree, boing mushroom, bubble pops, a chirping bird and wind chimes |
| ⭐ **Music & Dance** | Phoebi dances (bounce, side-to-side, spin, wave, jump) to the beat; tap decorations and swipe colorful note trails |

Phoebi is always on screen: she breathes, blinks, hops when invited, cycles happy
faces when tapped, and dances along whenever your toddler plays a note.

## Sound design

One central **AudioManager** (`js/audio.js`) with separate channels for
**background music**, **instruments**, **sound effects** and **Phoebi's voice**:

- Piano, xylophone, drums, bells, chimes, bird chirps and bubbles are synthesized live
  with the Web Audio API at their true frequencies — instant, distinct, and impossible
  to break. A compressor plus a voice cap keeps polyphony gentle and clip-free.
- Each world has its own looping BGM character, not just a new melody: a music-box
  lullaby at home, a warm piano arpeggio with bass, a drum groove, bright xylophone
  mallet plucks, sparse garden chimes with breeze and birdsong, and a bouncy party
  beat for dancing. The music **ducks automatically** while an instrument plays, so
  little melodies always shine through.
- Phoebi's voice streams her existing clip on first use, with a synthesized giggle as
  a graceful fallback.
- Audio starts only after the first tap (browser autoplay rules), pauses when the tab
  hides, and every setting persists on the device.

## Parent Corner

Hold the small **⚙ (top-right) for 2 seconds** — toddlers can't open it by accident:

- master volume, background-music volume, instrument volume, SFX volume,
- background music on/off, sound effects & Phoebi's voice on/off,
- return to the Little Musician home, or open the **main menu** to switch worlds.

## Technical notes

- Plain HTML/CSS/JavaScript, no build step, no backend/login/database.
- GitHub Pages ready; all paths relative (safe inside a repository sub-path).
  Phoebi's artwork is shared from the repo-root `assets/phoebi/` folder.
- Pointer Events for tap/swipe/glissando; huge touch targets; pupils of motion are
  gentle and `prefers-reduced-motion` is respected for ambient loops.
- Modular: `js/data.js` (notes, worlds, SVG instrument art), `js/audio.js`
  (central audio), `js/main.js` (state, world builders, tap/swipe engine).

```
little-musician/
  index.html        home + play screens, dock, Parent Corner
  css/style.css
  js/data.js        note frequencies, worlds, all SVG art
  js/audio.js       central AudioManager (BGM/instruments/SFX/voice)
  js/main.js        worlds, particles, Phoebi, tap & swipe engine
```
