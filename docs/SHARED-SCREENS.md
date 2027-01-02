# Shared screens change log

Super Solver copies these Peck & Say screens exactly: PIN pad, rotate prompt, Settings, Check for Updates button, version footer.
Every change to them is listed here, newest first, so the other app can be synced.

## Next release
- Settings › Voice, Kokoro (Peck & Say only): on a device that can't run Kokoro (Safari before 16.4), the card says "Requires iPadOS 16.4 or later." (iOS or Safari on other devices). The (i) pop-over says "Kokoro isn't available on this iPad. Cards use the iOS voice." The Download button and voice list are hidden, and Speed and Pitch set the iOS voice. Super Solver has no Kokoro, so nothing to copy.

## 0.3.14 (31-Dec-2026)
Keyboard fix, from Super Solver 0.4.4 to 0.4.7 (js/keyboard.js). No change in looks while the keyboard is closed.
- The screens keep their size when the on-screen keyboard opens (`keepSize` and `typing` in js/app.js `fit()`), and the page can no longer scroll (`#view` around `#stage`; `#bg` paints past the edges with a shadow).
- iPad: the window moves up just enough to keep the field above the keyboard, and back when it closes. iPhone: the field opens wide just above the keyboard, with its name above it.
- Different from Super Solver: a window can have several fields, so only the one in use moves (`data-kb-on`, set by js/keyboard.js). `data-kb-field` holds the name shown on iPhone, `data-kb-show` marks a larger block to keep in view (Hear It, symbol results), `data-kb-keep` marks a button that leaves the keyboard open. The window's buttons stay in place.
- Fields: Sample Sentence (Settings › Voice), Word on the Card, symbol search and What It Says (Add a Card), Edit Card, New Cards.

## 0.3.13 (31-Dec-2026)
Graykit 0.1.11 (wording rule, navy window tint, nested corners). Wording matches Super Solver 0.5.55 where the screens are shared.
- Settings, update button: "Install Update" (was "Update Ready · Tap to Install").
- Grown-Ups Only: "Hold the lock for 2 seconds. Letting go early does nothing, so little fingers can't get in." (was "Press and hold the lock… A quick tap does nothing…").
- Settings › Grown-Up Lock: "Hold Time" (was "Press-and-Hold Time"); Guided Access says "press the top button three times" (was "triple-click").
- Settings: setting cards go from 20px to 18.7px corners. The sheet, side buttons, text fields and pills are unchanged.
- The tint behind every window (PIN, Edit Card, About and the rest) is navy in dark, rgba(16,22,36,.45), as in Graykit. Light is unchanged.
- "Tap or Drag" and its (i) pop-over keep their words: a setting that controls a gesture may name it (Graykit rule).
- Peck & Say only: "Ready to Record", "Recording…", "The card plays it", "Choose a card to rename, move…", and the same pass over download notes and screen reader labels.

## 0.3.12 (31-Dec-2026)
- Settings, Board page (Peck & Say only): "Letters and Numbers Tab" is gone, because ABC 123 now lives on the Peck panel. New switch "Peck Panel" (on by default) shows or hides the Peck | Say switch.
- Edit Card sheet on Peck cards (Peck & Say only): adds "Copy to My Things", says "Hide from Peck", and has no Delete or Change Symbol.
- Board header (Peck & Say only): the first tab is flush with the board's left edge, and the board's top-left corner is square. Tapping the bird pulls down a projector screen with the logotype, version and release date (was the "&" balloon). Holding him still opens About.
- PIN pad, rotate prompt, update button, footer and About: no change.

## 0.3.11 (28-Dec-2026)
- Rotate prompt wording (now a Graykit 0.1.8 shared rule): heading "Rotate Your iPhone" / "Rotate Your iPad" / "Rotate Your Device" (was "Turn Your … Sideways"); note "Peck & Say only works in landscape orientation." (was "Peck & Say is made for landscape."). Use your own app name in the note. Layout, drawing, colors and device test unchanged.

## 0.3.10 (20-Dec-2026)
- Board (Peck & Say only): dragging a new card from the board onto the strip adds it at the spot where it's dropped; while it's held over the strip, the cards from that spot on slide right (0.22 s ease) to open a gap. If the strip is full, nothing moves and nothing is added. Tapping still adds to the end.

## 0.3.9 (20-Dec-2026)
- Board (Peck & Say only): while a strip card is held, the other strip cards slide (0.22 s ease) into the places they will take, and the faded card waits at its new spot, so the new order shows before the drop. Dragging off the strip puts everything back.

## 0.3.8 (20-Dec-2026)
- Settings › Board, Adding Cards to the Strip (i) pop-over: dropped the last sentence. It now reads: "Drag Only locks the strip against stray taps. A tap still says the card out loud, but only a card that is held and dragged onto the strip gets added." In Drag Only, letters and numbers have to be dragged too.
- Board (Peck & Say only): hold a strip card to pick it up, then drop it on another slot. It moves there and the cards in between shift over. A quick tap still removes it.

## 0.3.7 (17-Dec-2026)
- Settings › Board, new row under Sentence Strip Length: "Adding Cards to the Strip", segmented Tap or Drag (default) | Drag Only, with an (i) pop-over: "Drag Only locks the strip against stray taps. A tap still says the card out loud, but only a card that is held and dragged onto the strip gets added. Letters and numbers still add with a tap." Saved as settings.addMode ('tap' | 'drag'); Reset Settings clears it. Peck & Say only (Super Solver has no sentence strip).
- Settings › Board, Reset Starter on Each Tab hint: "Opens with “I want”, and “I feel” on feelings. A removed starter stays off."
- Board (Peck & Say only, not shared): press and hold the strip starter for 1 s (ring fills, steady) to remove it; gold dashed slot remains; tab changes keep it empty; tapping a starter in the core panel brings it back. Core words can be dragged onto the strip.

## 0.3.5 (16-Dec-2026)
Gender-neutral grown-up wording, matching Super Solver 0.3.7. Every he/him/his/she/her that meant the child is gone (searched all screens, settings, prompts and About):
- Settings › Grown-Up Lock, Guided Access row title: "Keep Them in the App" (was "Keep Him in the App"). Word for word as Super Solver.
- Edit Cards (board in edit mode), help line under the title: "Tap a card to rename, move, hide or delete it. Hidden cards stay here for you but don't show on the board." (was "...but he won't see them."). Peck & Say only.
- Add/Edit Card, "Hide from the Board" row note: "For cards they aren't ready for yet. Nothing is deleted." (was "For cards he isn't ready for yet."). Peck & Say only.
- No other child pronouns found: PIN pad, rotate prompt, Voice, Backup, Appearance, footer, Check for Updates and About had none.

## 0.3.4 (15-Dec-2026)
- Settings, “Wow” Card Sound row: with no file chosen, the note now reads "Plays the built-in Anime WOW · choose a file to replace it" (was "Uses the voice until you choose a file"). The Pixabay clip ships as sounds/wow.mp3 and is the default Wow card sound; Say It still speaks "wow" with the voice engine. Super Solver: copy only if it has a matching sound setting.

## 0.3.3 (14-Dec-2026)
- About screen credits: new line after the Kokoro line, matching Super Solver 0.3.0: Wow sound: “Anime WOW - Sound Effect” by ejah_music, Pixabay (Pixabay Content License). The clip itself is not in the repo (the license bars redistributing the file on its own).

## 0.3.2 (14-Dec-2026)
- Device-aware wording, matching Super Solver 0.2.7. Every hard-coded "iPad" in grown-up text now names the device the app runs on. Detection (dc.js, same test as the rotate prompt): `DEVNAME` = "iPhone" (iPhone/iPod), "iPad" (iPad, or Macintosh with touch), otherwise "device". `DEVSETTINGS` = "iPhone Settings" / "iPad Settings" / "your device’s Settings". Rotate prompt unchanged. Every other word unchanged.
- Shared lines (must match Super Solver word for word):
  - Settings footer: "Changes save on this {DEVNAME} right away."
  - Backup: "Cards, recordings and settings live only on this {DEVNAME}. …"
  - Backup check (progress screen): "Reading the file. Nothing on this {DEVNAME} changes yet."
  - Sound file error (Wow file): "That file could not be played on this {DEVNAME}. MP3, M4A and WAV files work."
  - Grown-Up Lock: "Turn on Guided Access in {DEVSETTINGS} › Accessibility › Guided Access, then triple-click the {side button on iPhone / top button on iPad and other devices} while the board is open."
- Peck & Say only lines (same rule):
  - Add/Edit Card: "Not enough room on this {DEVNAME} to keep that symbol."
  - Card delete note: "This removes the card, its symbol and its sound from this {DEVNAME}. …"
  - Kokoro info: "…runs on this {DEVNAME} and works offline…"; Piper blurb "…suits older devices." (was "older iPads"); Make Kokoro Sounds dialog: "…made once on this {DEVNAME}."
  - Siri Voice row and (i) note: "…in {DEVSETTINGS} › Accessibility › Read & Speak…" (shown only when the voice engine is iOS).
  - Left as is: "No voices found yet on this device. On the iPad this list fills with its installed voices." and the "iPad" card label on the Play board (a word for the child).

## 0.3.0 (13-Dec-2026)
- Settings › Voice (shared Settings screen): iOS Voices and Kokoro each keep their own Speed and Pitch (saved as rate/pitch and krate/kpitch). Both start at 0.50 / 1.00. A device that already had Kokoro on keeps the speed and pitch it was using. Layout unchanged.
- Settings › Appearance: theme options read Light / Dark / Follow System (was "Match iPad").

## 0.2.76 (13-Dec-2026)
- Home-screen icon (Peck & Say only, not shared): the Curious bird and "&" balloon as a sticker (white die-cut edge) on a sky fade (#CFE6F5 to #78AAD6), with a sky-tinted shadow so it mostly disappears when iOS uses Dark icons. One icon serves Light and Dark: web apps can't supply a separate dark icon. Super Solver can use the same sticker approach for its icon.

## 0.2.75 (13-Dec-2026)
- New grown-up dialog "Make Kokoro Sounds" (shown when Kokoro is turned on, or its voice/speed/pitch changed, and card sounds would need to be made): "Your settings" line, then three choices: Use Ready-Made Sounds (Heart, Speed 0.50, Pitch 1.00; the shipped clips), Keep My Settings (make N sounds, about X to Y minutes), Switch to iOS/macOS/System Voices (Siri and built-in voices, no wait). Cancel or tap outside closes. (i) pop-over explains ready-made clips. Super Solver has no Kokoro, so nothing to copy unless it adds voices.
- Kokoro progress screen counts only sounds that really need making (ready or shipped clips load silently behind a small "Loading sounds…" pill).

## 0.2.74 (13-Dec-2026)
- New: About screen, opened by pressing and holding the peeking bird for 2 seconds (no PIN). Shows the logotype (Baloo 2 ExtraBold, tilted letters) and app icon side by side, tagline, "Designed by Ross A. Reyman", "Version 0.2.N · Released DD-MMM-YYYY", then credits in 12px: symbols, fonts, Kokoro voices, and "Large language models (LLMs) were used to assist development." Red X or tap outside closes. Planned as a Graykit component later; Super Solver can copy it with its own lockup and credits.
- Board header (Peck & Say only, not shared): the Curious bird peeks over the tabs; tap = "&" balloon + chirp for 5 s.
- New home-screen icon: the Curious bird with an "&" balloon on sky blue.

## 0.2.72 (13-Dec-2026)
- Voice page (shared Settings screen): default speech speed 0.85 to 0.50 (Ross: slower and clearer for a speech-delayed child). Speed slider range 0.40 to 1.30 (was 0.50 to 1.30). Applies to every built-in voice, System Default/Siri included. A speed already saved on the device stays.

## 0.2.71 (13-Dec-2026)
- Backup page (shared Settings screen): no more iPad pop-up alerts. In-app rows instead: "Backup Ready · Save File" when iPadOS needs another tap for the share sheet, "Saved ✓" after saving, a red message for a wrong or damaged file, and "Restore This Backup?" (Cancel / Yes, Restore) after the file is checked. Progress screen while saving, checking and restoring. Last backup date reads DD-MMM-YYYY.

## 0.2.70 (13-Dec-2026)
- Peck & Say now loads Graykit 0.1.0 (graykit/graykit.css, copied from github.com/peck-and-say/graykit) and takes its base colors from it: ink, muted, faint, sheet, bg, soft, line, card, tab, go, go-ink, go-soft. Settings, PIN pad and Add/Edit Card read the same tokens (set on html[data-theme]).
- faint text is darker to pass 4.5:1: light #8B867F to #6C6760, dark #8E99B2 to #A0AABF (footer note, hints).
- Corner radius snapped to Graykit steps: 16 (sm), 18 and 20 to 20 (md), 24 (lg), 26 and 28 to 28 (xl). Pills and circles unchanged.

## 0.2.69 (13-Dec-2026)
- Shared screens now follow the Graykit Layered Theme (github.com/peck-and-say/graykit). Rotate prompt moved from its own grays onto Graykit base colors: light bg #EDEAE5, text #2D2A27, note #615C56, device #FFFFFF outlined #2D2A27; dark bg #1F2A42, text #EEF1F6, note #B4BDD0, device #34425F outlined #EEF1F6. Arrow unchanged (#3D6B4C, dark #7FC495).

## 0.2.68 (13-Dec-2026)
- Rotate prompt: words and drawing follow the device. "Turn Your iPhone Sideways" (iPhone drawing), "Turn Your iPad Sideways" (iPad drawing), "Turn Your Device Sideways" (plain device drawing, any non-Apple device). Detection: user agent iPhone/iPod, or iPad / Macintosh with touch. Shown on any touch screen held upright (iPad included), never on desktop. Neutral core colors: light bg #ECECEB, text #2B2B2B, note #616161; dark bg #1D1E21, text #EDEDEF, note #B3B5BA; arrow #3D6B4C (dark #7FC495). Title 23px Futura bold, one line; 1.5x on screens 700px+ wide.
- Light theme nudged from oat toward neutral (bg #EDEAE5, page/sheet #F8F6F3, soft #EEEBE6, tab-off #E3DED6, line #D9D4CC, ink #2D2A27, muted #615C56 / #67625C, faint #8B867F, shadows rgba(40,30,20,x)). Settings, PIN and Add/Edit Card use these light values; dark theme unchanged.
- Base theme = generic clean kid UI kit shared by the apps; richer apps add real visual layers on top (materials, illustration), not recolors.

## Current state (0.2.67, 12-Dec-2026)
- Settings footer: "Version 0.2.N" (tap shows build fingerprint), "Released DD-MMM-YYYY" (Pacific date), symbols credit, Check for Updates button.
- PIN pad: keys fire on press; gear and grid-dots need press-and-hold 2s, then PIN.
