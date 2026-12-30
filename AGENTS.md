# DeenODunya — Project Rules

## Communication Style
- The user is a beginner. Always explain changes in short, plain English.

## Project Overview
- **DeenODunya** is a live Islamic spirituality PWA hosted on Cloudflare Pages (`https://deenodunya.pages.dev`, GitHub repo `moramy19/deenodunya`).
- Features: Holy Quran (Uthmani Arabic + Quran.com certified pronunciation transliteration + M.A.S. Abdel Haleem & Dr. Mustafa Khattab translations + Mishary Alafasy audio), Daily Prayer Times (any city + 11 calculation councils), Ramadan Countdown & Suhoor/Iftar timetable, Live Qiblah Compass, Nearest Masjids finder, Authentic Hadith collections, and 6-category Hisnul Muslim Duas & Adhkar.
- See `ROADMAP.md` for planned **Lock Screen & Home Screen Widgets** when converting DeenFlow into a native iPhone app.

## Required Workflow for Every Code Change
1. Run `test-deenflow.js` (using `node` or macOS `jsc` shim), syntax-check `app.js`, `duas-data.js`, and `sw.js`, and validate `manifest.webmanifest`.
2. Bump `CACHE_NAME` in `sw.js` when changing app code/assets.
3. Commit and push to `origin main`.
