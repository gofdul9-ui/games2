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
- **After a letter phrase finishes speaking**, the teacher pauses ~2.5 seconds and then
  moves to the next letter by herself — A → B → … → Z → back to A — a gentle sing-along
  loop. Tap the letter to hear it again, swipe, open a menu, or go home at any moment
  to take over; vowel mode always stays manual.
- **Tap the big “Aa” button** → the **Pilih Huruf** menu shows all letters A–Z at once;
  tap any letter to jump straight to it — no need to go next-next-next.
- **👀 Lihat Papan Huruf A–Z** (inside that menu) → a pure alphabet board: all 26 big
  letters with no object pictures; tap a letter to hear its full recorded phrase
  while the letter itself bounces and lights up — then the highlight steps to the
  next tile by itself after a short pause, looping Z → A.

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

| Recorded clips | Status |
|---|---|
| `a.mp3` … `z.mp3`, plus `vowel-e.mp3` | Complete — every letter has a recording |

The audio manager probes each clip lazily and caches the result; a missing or failed clip
falls back automatically to the Web Speech API (`id-ID`, rate set in the Parent Corner),
so the game always speaks and never errors. All 26 letter recordings are now in place;
replacement clips can simply be dropped over `assets/voice/<letter>.mp3` files
(lowercase letter; the vowel-mode E clip is `vowel-e.mp3`) — no code change needed.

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
  assets/voice/     recorded letter clips (a–z + vowel-e, complete)
  assets/mascot/    Gugu Gaga expression PNGs
```
