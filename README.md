# PEW PEW — Indaun: Ang Baba Yaga ng Maynila

A mobile-first, neon-noir **John Wick-style** top-down action shooter starring **Indaun**, packed with punchy Tagalog one-liners, bullet-time slow-mo, gun-fu takedowns, and Manila stages.

## Features
- **Mobile-First Twin-Stick Touch Controls**: Floating left-thumb movement (`TAKBO`), right-thumb aim + auto-fire (`TUTOK & PEW`), plus tactile thumb buttons for **Pokus (Bullet-Time)**, **Iwas (Dodge Roll)**, **Gun-Fu Takedowns**, **Active Reload (`KARGA`)**, and **Gun Throwing (`BATO`)**. Also supports Desktop `WASD` + Mouse!
- **5 Weapons**: `9MM "Baba Yaga"`, Dragon's Breath Shotgun `"Sabog-Baga"`, Dual Micro-SMGs `"Ratratan"`, Indaun's signature **Suction Dart Special**, and No. 2 `"Ang Lapis"`.
- **4 Manila Stages + Endless Survival**: *Eskinitang Binondo*, *Club Manila*, *BGC Rooftop Helipad*, and *Continental Maynila* (featuring Boss **Don Carlo**).
- **Procedural Web Audio Synthwave & Foley**: Dynamic John Wick club bassline that low-passes and slows down in Bullet Time.

- **Stage Twists**: exploding kwek-kwek carts (Binondo), brownouts (Club Manila), wind gusts that bend bullets (BGC rooftop).
- **Checkpoints**: story deaths restart the current stage; the title screen offers *Ituloy* from the last stage reached.
- **Cover** (`js/cover.js`): the title screen is a komiks cover drawn on a canvas; controls live behind "Paano maglaro?".
- **Komiks Layer** (`js/komiks.js`): takedown cut-in panels, hand-lettered sound words and Don Carlo's splash page, drawn on their own canvas above the game. Art is in `assets/komiks/`.
- **Pokus Finisher**: enemies in your sights get marked during Pokus (automatically on phones); when it ends with two or more marked, they all drop at once. Tuning is in `FINISHER`, at the top of `js/komiks.js`.
- **Komiks End Page** (`js/komikspage.js`): every run ends as a one-page komiks made from snapshots of its best moments. That page is also the picture people share; `js/sharecard.js` is the fallback.
- **Voice Lines**: Indaun's clips live in `assets/voice/`; `js/voice.js` maps each on-screen line to its clip.

- **Play Counter**: totals come from the Cloudflare Worker `pew-pew-counter` (source in `counter/worker.js`, D1 database `pew-pew-stats`). Only daily totals are stored, and only the live site counts. The title screen shows a joke number ("42,069 ... CHAR!"), not these totals.

## Run Locally
```bash
python3 -m http.server 8787
```
Then open `http://localhost:8787`.
