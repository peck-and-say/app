# Peck & Say

*pick, echo, chain, say*

A picture-card talker for iPad, made for one boy who doesn't speak yet. Tap pictures to build a short sentence, then tap **say it** to hear it.

**Open it:** https://peck-and-say.github.io/app/ in Safari on the iPad, then Share › **Add to Home Screen**. Launch it from the home screen icon so it runs full screen and works offline.

## What's in v0.1

- Board with category tabs, picture cards, an 18-word core panel and a sentence strip
- Speech with the iPad's built-in voices (voice, speed and pitch in settings)
- Light and dark themes, three lettering styles, bright or classic card colors
- Grown-up lock (press and hold the gear, then the PIN; it starts as 1234, change it in settings)
- Add your own cards with a symbol, category, word type and sound (iPad voice, your recording or a sound file)
- Edit mode: rename, reorder, hide or delete cards; reset to factory
- Everything saves on the iPad only. Save a backup file from settings now and then.

Nothing personal is stored in this repository: cards, recordings and settings live only on the iPad.

## How it's built

Plain HTML, CSS and JavaScript with no build step. [Preact](https://preactjs.com) and [htm](https://github.com/developit/htm) are vendored in `js/vendor/`. A service worker keeps the app offline; a new version installs quietly and is applied only when a grown-up taps **update ready** in settings.

## Credits

- Symbols: [OpenMoji](https://openmoji.org), the open-source emoji and icon project. License: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Some symbols are custom drawings in the OpenMoji style.
- Fonts: Nunito and Fredoka, [SIL Open Font License 1.1](https://openfontlicense.org). Futura is the iPad's built-in font.
- Preact and htm: MIT License (see `js/vendor/`).
- [kokoro-js](https://github.com/hexgrad/kokoro) 1.2.1 (bundles Transformers.js): Apache License 2.0 (see `js/vendor/kokoro.LICENSE`). The Kokoro-82M voice model (Apache 2.0) downloads from Hugging Face when a grown-up turns it on.
