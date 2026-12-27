# Ruáingga Type Master & Hanifi Rohingya Keyboard (`𐴌𐴟𐴇𐴥𐴝𐴚𐴒𐴙𐴝`)

A complete, publish-ready **Hanifi Rohingya Unicode (U+10D00–U+10D3F)** keyboard and **Mavis Beacon–style touch-typing game**, zero-build and ready to deploy anywhere.

## What's Included

1. **`trainer.html` — Ruáingga Type Master (Flagship Typing Game & Hand Tutor)**
   - **Translucent Dual-Hand SVG Guide (Mavis Beacon style):** Dynamically tracks exact DOM key coordinates, animates each individual finger onto the target keycap, uses **opposite-hand Shift** (`Left Pinky ↔ Right Shift`, `Right Pinky ↔ Left Shift`), and offers `ON` / `Ghost` / `OFF` modes.
   - **Classic ANSI Rohingya Keyboard:** Crisp rounded keys with bottom-left Latin hints, centered Hanifi Rohingya glyphs, top-right Shift previews, home-row bumps (`F`/`J`), and toggleable **10-finger color zones**.
   - **3 Game Modes:**
     - **🎓 Campaign (10 Lessons + Custom Text):** Foundations → Alphabet → Shift Letters → Tones & Marks → Digits & Punctuation → Real Words → Grand Master Challenge, with 1–3★ stars and WPM sparkline chart.
     - **🚀 Glyph Rain Arcade:** Falling glowing Hanifi Rohingya orbs, 3 lives, combo multiplier (`x1`–`x5`), wave progression, golden slow-mo/heart power orbs, laser spark bursts, and local high scores.
     - **🏁 Speed Race:** Race your rocket against a Pace Ghost (`14`, `22`, `32`, or `45 WPM`) along a live race track.
   - **Gamification:** XP & 8 Ranks (*Novice → Grandmaster*), Daily Streak, Combo Flames, Confetti bursts, Procedural Web Audio sounds, and **12 unlockable Badges** saved in `localStorage`.
2. **`index.html` — Free-Type Hanifi Rohingya Web Keyboard**
   - Phonetic physical typing, 3 on-screen layouts (Phonetic, Hanifi Alphabet RTL, Numbers & Punctuation), quick vowels/marks strip, full 50-character chart modal, Copy, UTF-8 `.txt` download, Undo/Redo, font size controls, and synced Light/Dark theme.
3. **`keyman/` — System Keyboard Source Files (Keyman Developer)**
   - `rohingya_phonetic.kmn` (55 mapping rules for Windows, macOS, Linux, Android, iOS, Web)
   - `rohingya_phonetic.keyman-touch-layout` (`default`, `shift`, and `numeric` mobile layers)
4. **`manifest.webmanifest`** — PWA metadata so users can install Type Master as an app.

---

## Publish It Free in 1 Minute

No build step or server is required — all paths are relative and work over both `file://` and `https://`:

- **GitHub Pages:** Push this folder to a GitHub repo → **Settings → Pages → Deploy from branch (`main`, `/root`)**. Your game goes live at `https://<user>.github.io/<repo>/trainer.html` (tip: rename `trainer.html` to `index.html` if you want the game as your main landing page, and rename the free-type keyboard to `keyboard.html`).
- **Netlify Drop:** Drag and drop the `rohingya-keyboard` folder onto <https://app.netlify.com/drop>.
- **Cloudflare Pages / Vercel:** Connect your GitHub repo with **No build command** and output directory `.`.

---

## Compile the Keyman System Keyboard (Optional)

1. Install **Keyman Developer** (free) on Windows from <https://keyman.com/developer/>.
2. Open `keyman/rohingya_phonetic.kmn` alongside `keyman/rohingya_phonetic.keyman-touch-layout`.
3. Optionally bundle **Noto Sans Hanifi Rohingya** (`NotoSansHanifiRohingya-Regular.ttf`) in the `.kps` package so characters render on older devices.
4. Click **Compile** to generate `.kmx`, `.js`, and `.kmp` installers.

---

## Phonetic Key Mapping Summary

| Key | Glyph | Shift Glyph | Unicode |
| --- | --- | --- | --- |
| `a` / `A` | 𐴝 (Vowel A) | 𐴀 (Carrier A) | `U+10D1D` / `U+10D00` |
| `b` | 𐴁 (Ba) | — | `U+10D01` |
| `c` | 𐴆 (Ca) | — | `U+10D06` |
| `d` / `D` | 𐴊 (Da) | 𐴋 (Dda) | `U+10D0A` / `U+10D0B` |
| `e` | 𐴠 (Vowel E) | — | `U+10D20` |
| `f` / `F` | 𐴉 (Fa) | ◌𐴥 (Tahala) | `U+10D09` / `U+10D25` |
| `g` / `G` | 𐴒 (Ga) | ◌𐴦 (Tana) | `U+10D12` / `U+10D26` |
| `h` / `H` | 𐴇 (Ha) | ◌𐴤 (Harbahay) | `U+10D07` / `U+10D24` |
| `i` | 𐴞 (Vowel I) | — | `U+10D1E` |
| `j` | 𐴅 (Ja) | — | `U+10D05` |
| `k` / `K` | 𐴑 (Ka) | 𐴈 (Kha alt) | `U+10D11` / `U+10D08` |
| `l` | 𐴓 (La) | — | `U+10D13` |
| `m` | 𐴔 (Ma) | — | `U+10D14` |
| `n` / `N` | 𐴕 (Na) | 𐴣 (Na Khonna) | `U+10D15` / `U+10D23` |
| `o` | 𐴡 (Vowel O) | — | `U+10D21` |
| `p` | 𐴂 (Pa) | — | `U+10D02` |
| `q` / `Q` | 𐴚 (Nga) | 𐴛 (Nya) | `U+10D1A` / `U+10D1B` |
| `r` / `R` | 𐴌 (Ra) | 𐴍 (Rra) | `U+10D0C` / `U+10D0D` |
| `s` / `S` | 𐴏 (Sa) | 𐴐 (Sha) | `U+10D0F` / `U+10D10` |
| `t` / `T` | 𐴃 (Ta) | 𐴄 (Tta) | `U+10D03` / `U+10D04` |
| `u` | 𐴟 (Vowel U) | — | `U+10D1F` |
| `v` | 𐴜 (Va) | — | `U+10D1C` |
| `w` / `W` | 𐴖 (Wa) | 𐴗 (Kinna Wa) | `U+10D16` / `U+10D17` |
| `x` / `X` | 𐴈 (Kha) | 𐴢 (Sakin) | `U+10D08` / `U+10D22` |
| `y` / `Y` | 𐴘 (Ya) | 𐴙 (Kinna Ya) | `U+10D18` / `U+10D19` |
| `z` / `Z` | 𐴎 (Za) | ◌𐴧 (Tassi) | `U+10D0E` / `U+10D27` |
| `0`–`9` | 𐴰–𐴹 | — | `U+10D30`–`U+10D39` |
| `,` `;` `?` `.` | `،` `؛` `؟` `.` | — | `U+060C` `U+061B` `U+061F` |
