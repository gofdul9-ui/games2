# My Little Phoebi – Phoebi Chubi's Virtual Pet World

A gentle virtual-pet world for toddlers aged 1–2, starring **Phoebi Chubi** in her
own little house. Tap and swipe only — no scores, no timers, no losing, no game over.

## The six rooms

| Room | What your toddler can do |
| --- | --- |
| **Rumah** (Living Room) | Phoebi's main hangout. Tap her for giggles, jumps and waves; swipe across her to pet her. Tap the TV, lamp, sofa, plant, picture, toy box and rug — each one moves and plays a soft sound. |
| **Makan** (Kitchen) | Tap a banana, apple, strawberry, milk, cookie or carrot and watch it float to Phoebi with happy chewing, gulping sounds. The food comes back — nothing is ever used up. |
| **Mandi** (Bathroom) | Tap the shower for falling water sounds, the soap for bubbles, then tap each bubble to pop it. Squeak the rubber duck, and finish with a cosy towel-dry wiggle. |
| **Tidur** (Bedroom) | A quiet night room with moon and stars. Tap the bed and Phoebi yawns, drifts off with floating "z"s and a soft lullaby. Tap her (or the bed) to wake with a stretch. Time of day never matters. |
| **Main** (Playroom) | Bouncy ball, floating balloons and bubbles, three stacking blocks that sing higher and higher, a spinning top, a mini xylophone, and a teddy to hug. |
| **Gaya** (Dress-up) | Dress Phoebi with party hats, a crown, a bow, a flower clip, sunglasses and a scarf that cycles through colours. Decorate the house too: three wallpapers, three rug colours, and twinkling string lights. Everything is free, forever. |

## Gentle care, never punishment

Phoebi has four soft needs — hunger, cleanliness, energy and happiness — that only
ever drift very slowly and rest at kind floors. Being a little hungry just makes her
look toward the kitchen; being sleepy makes her yawn. She **never** gets sick, sad or
hurt, there are no guilt messages, countdowns, streaks or "come back!" pressure, and
the game is exactly as lovely after a week away as after a minute.

Feeding restores hunger, bathing restores cleanliness, sleeping restores energy, and
playing/petting restores happiness.

## Phoebi's voice

Phoebi giggles with her signature voice clip on selected happy moments (never on
every tap), with a tiny synthesized giggle as fallback if the clip cannot load.
Indonesian narration phrases are pre-recorded MP3s with device `id-ID` speech
synthesis as fallback:

- "Halo, Phoebi!" · "Nyam, nyam, nyam!" · "Mandi yuk!" · "Tidur yuk!" · "Ayo bermain!"
- plus soft one-word phrases spoken by the device voice when needed ("Enak!", "Segar!", …)

## Sound

A central audio manager (`WXAudio`) has four channels — background music, sound
effects, Phoebi's voice/narration, and ambience — with a compressor and a voice cap
so sounds never stack into a loud wall. Each room has its own gentle music character:
warm marimba in the living room, cheerful bells in the kitchen, chimey water music
in the bath, a slow lullaby in the bedroom, playful marimba in the playroom. Music
ducks politely under narration. Audio only starts after the first touch, as browsers
require, and a global mute lives in the Parent Corner.

## Parent Corner

Hold the small ⚙ button (top right) for **2 seconds** to open grown-up settings:
master/music/SFX/voice volumes, individual toggles, mute-all, and a two-tap reset.
The child-facing area has no ads, purchases, external links, chat, or accounts.

## Saving

Phoebi's look, her accessories, the room decorations and the audio preferences save
automatically in `localStorage` on this device only. No accounts, no backend, no
personal data.

## Running it

Static site — just open `index.html` through any static server, e.g.:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/my-little-phoebi/
```

Paths are relative, so it also drops straight onto GitHub Pages. Phoebi's artwork is
reused unchanged from `../assets/phoebi/`.
