# Gugu Gaga – My First Alphabet World

Interactive alphabet playground for toddlers aged **12–24 months**, served from its own
route next to the main game: **`/gugu-gaga/`** (Phoebi Chubi stays at the repo root).

![Gugu Gaga](assets/icon.svg)

## Play · Listen · Learn!

Only two gestures exist: **tap** and **swipe**.

- **Tap the giant letter** → it bounces, Gugu Gaga cheers, and the teacher's voice says
  e.g. *"A… A untuk Apel!"* while the picture jumps and sparkles burst.
- **Tap the picture** → hear its name again (*"Apel!"*).
- **Swipe left / right** (or use the huge arrows) → move through the alphabet, freely,
  in any order, any number of times. No scores, no timers, no wrong answers.

### Two modes from the home screen

- **Huruf A–Z** — the full alphabet. Every letter has its own colour, a big uppercase +
  lowercase pair, and an Indonesian starter word whose first letter always matches:
  A Apel · B Bola · C Cicak · D Domba · E Elang · F Flamingo · G Gajah · H Harimau ·
  I Ikan · J Jeruk · K Kucing · L Lebah · M Mangga · N Nanas · O Obor · P Pisang ·
  Q Queen · R Rusa · S Sapi · T Topi · U Ular · V Vas · W Wortel · X Xilofon · Y Yoyo · Z Zebra
- **Vokal AIUEO** — five mini-worlds with their own backgrounds, music and ambience:
  **A** Apel (pink garden, apples gently falling) · **I** Ikan (underwater, bubbles rising) ·
  **U** Ular (green garden) · **E** Es krim (pastel sprinkles) · **O** Obor (warm torch glow).
  Big vowel buttons on top switch worlds; swipe also moves between vowels.

Gugu Gaga the mascot is always present: she blinks, bobs and waves, jumps and spins when
tapped (with her own voice clip), and celebrates every letter tap alongside your child.

## Voice-over: recordings first, TTS as fallback

The teacher's voice is a real recorded warm Indonesian voice, one clip per letter
(`"A… A untuk Apel!"`) stored in `assets/voice/`:

| Already recorded | Spoken by device TTS (id-ID) for now |
|---|---|
| a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, u, vowel-e | r, s, t, v, w, x, y, z (next recording round) |

The audio manager probes each clip lazily and caches the result; a missing or failed clip
falls back automatically to the Web Speech API (`id-ID`, rate set in the Parent Corner),
so the game always speaks and never errors. **To complete the recordings**, just drop
`assets/voice/<letter>.mp3` files in place (lowercase letter; the vowel-mode E clip is
`vowel-e.mp3`) — no code change needed.

Musik latar **otomatis mengecil (ducking)** saat suara guru berbicara, dan ucapan baru
selalu menghentikan ucapan sebelumnya agar tidak pernah bertumpuk.

## Parent Corner

Hold the small **⚙ (top-right) for 2 seconds** — toddlers can't open it by accident:

- background music on/off, sound effects on/off, teacher voice on/off,
- volume slider,
- teacher voice speed (Pelan / Normal) — applies to the TTS fallback; recordings play at
  their recorded speed,
- back to menu.

Settings persist on the device. Suggested gentle session: ±10–15 minutes together.

## Technical notes

- Plain HTML/CSS/JavaScript, no build step, no backend/login/database.
- GitHub Pages ready; all paths relative (`/gugu-gaga/` sub-path safe).
- Data (`js/data.js`) is kept separate from UI logic (`js/main.js`) and from the single
  central audio manager (`js/audio.js`): music, SFX, ambience, mascot voice and
  voice-over all live there. Audio starts only after the first gesture.
- All 28 object illustrations are inline SVG drawn in code. Gugu Gaga herself is the
  supplied penguin-costume sticker artwork (`assets/mascot/`, transparent PNGs,
  lazy-loaded expressions).
- Pointer Events for tap/swipe; huge touch targets; responsive phone/tablet/desktop.

```
gugu-gaga/
  index.html        home + lesson screens, Parent Corner
  css/style.css
  js/data.js        alphabet & vowel data + all SVG art + mascot
  js/audio.js       central audio manager (music/SFX/ambient/voice/TTS)
  js/main.js        state machine, tap & swipe engine, particles
  assets/voice/     recorded letter clips (a–q, u, vowel-e)
  assets/mascot/    Gugu Gaga expression PNGs
```
