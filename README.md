# Peck & Say

*pick, echo, chain, say*

A picture-card talker for iPad, made for one boy who doesn't speak yet. Tap pictures to build a short sentence, then tap **say it** to hear it.

**Open it:** https://peck-and-say.github.io/app/ in Safari on the iPad, then Share › **Add to Home Screen**. Launch it from the home screen icon so it runs full screen and works offline.

## What's in it

- **Say:** the board, with category tabs, picture cards, an 18-word core panel and a sentence strip
- **Peck:** picture sets for naming things: 49 animals in 7 groups, ABC 123 and colors. Chips choose the group; a tap says the name and shows the picture large. A grown-up can copy a card to My Things to use it in sentences
- Big (8) or Medium (15) cards per page
- Speech with the device's built-in voices, or Kokoro neural voices (Beta, needs Safari 16.4 / iPadOS 16.4 or later), with voice, speed and pitch in Settings. System Default plays the voice chosen in iPad Settings › Accessibility › Read & Speak › Voices (Siri voices work there).
- Light and dark themes, three lettering styles, bright or classic card colors
- Grown-up lock (press and hold the gear, then the PIN; it starts as 1234, change it in Settings)
- Add your own cards: search all OpenMoji symbols or upload your own, pick a tab and word type, and a card sound (voice engine, your recording or a sound file)
- New card packs arrive with app updates; a grown-up adds, hides or skips each one
- Edit mode: rename, reorder, hide or delete cards; reset to factory
- Everything saves on the iPad only. Save a backup file from Settings now and then.

Nothing personal is stored in this repository: cards, recordings and settings live only on the iPad.

## How it's built

Plain HTML, CSS and JavaScript with no build step. [Preact](https://preactjs.com) and [htm](https://github.com/developit/htm) are vendored in `js/vendor/`. A service worker keeps the app offline; a new version installs quietly and is applied only when a grown-up taps **update ready** in settings.

## Known issues

- iPhone: add the app to the Home Screen from **Safari**. Adding it from Firefox (and likely other non-Safari browsers on iOS) gives a generic letter icon instead of the app icon.

## Credits

- Symbols: [OpenMoji](https://openmoji.org), the open-source emoji and icon project. License: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Some symbols are custom drawings in the OpenMoji style.
- Fonts: Baloo 2, Titan One, Jost, Nunito and Fredoka, [SIL Open Font License 1.1](https://openfontlicense.org). Futura is the iPad's built-in font.
- Wow sound (`sounds/wow.mp3`, the default sound of the wow card): "Anime WOW - Sound Effect" by ejah_music, [Pixabay](https://pixabay.com), under the [Pixabay Content License](https://pixabay.com/service/license-summary/). It ships as part of the app; the license does not allow sharing the file on its own.
- Preact and htm: MIT License (see `js/vendor/`).
- [kokoro-js](https://github.com/hexgrad/kokoro) 1.2.1 (bundles Transformers.js): Apache License 2.0 (see `js/vendor/kokoro.LICENSE`). The Kokoro-82M voice model (Apache 2.0) downloads from Hugging Face when a grown-up turns it on. Ready-made Kokoro sounds (Heart voice) for the built-in cards ship in `kclips/`, made with the same model.
