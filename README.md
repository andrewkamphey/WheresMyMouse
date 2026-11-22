# Where's My Mouse?

**[wheresmymouse.com](https://wheresmymouse.com/?utm_source=github&utm_medium=readme)**

<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="Where's My Mouse? icon">
</p>

A native macOS menu bar app for managing pointer size and color, for when you (or everyone watching your screen) can't find the mouse. Make the pointer bigger (up to 15×), change its fill and outline colors, and switch between presets in one click, live, without opening System Settings.

![macOS 14+](https://img.shields.io/badge/macOS-14%2B-blue)
![Swift](https://img.shields.io/badge/Swift-6.2-orange)

![Where's My Mouse?](docs/social-preview.png)

## Features

- **Size from 1× to 10×**: past System Settings' 4× limit, applied live as you drag. Tick **Extra large sizes** for up to 15×.
- **Fill and outline colors**: quick swatches, or any color from the color picker.
- **Presets**: starts with just Default; save the current pointer as your own (e.g. a big blue one for recording), then rename, update, or delete it.
- **Cursor Recipes**: 32 ready-made looks (seasonal, pop culture, colors from around the world) under **Recipes** in the menu, or one click from [wheresmymouse.com/recipes](https://wheresmymouse.com/recipes?utm_source=github&utm_medium=readme). Each one becomes your own preset.
- **App rules**: add apps to a preset with its ＋ button (e.g. OBS and Loom → a big blue "Recording" preset). While one of those apps is in use, the pointer switches to that preset; an app can only belong to one preset, and moving it asks first. Follow the active app or the last one opened; with none open, it's back to Default.
- **Super shake**: shake the mouse and the pointer briefly grows to 3× its size (at least 10×, up to 30×), at any size. macOS's own shake-to-locate tops out around 4×; there's a switch for that too.
- **Launch at login**: and sizes above 4× are re-applied when the app starts.
- **Automatic updates**: Sparkle checks daily and asks before installing.

### Free, with a one-time Unlock

Free: sizes up to 5×, fill and outline colors, Super shake, macOS shake to find, launch at login. A one-time $9.99 **Unlock**, bought in the app, adds sizes up to 30×, presets and Cursor Recipes, and app rules. Checkout is Amore's (Stripe, in the browser); the license activates by itself, and the emailed license key unlocks other Macs. The Mac App Store version (`AppStore/`) has the same free tier and the same Unlock as an in-app purchase.

<img src="docs/menu-dark.png" width="300" alt="The Where's My Mouse? menu">

## What it's for

A tiny pointer is fine when you're the only one looking at the screen. It gets lost as soon as someone else is watching, or when the screen is big, busy, or compressed.

- **Screen recordings and tutorials.** Loom, QuickTime, OBS, ScreenFlow, Descript: viewers follow the pointer, and at normal size it vanishes, especially once the video is scaled down or cropped for social.
- **Live demos and presentations.** Projectors and conference screens make the default pointer unreadable from the back of the room. One click to a big red pointer, one click back.
- **Screen sharing on calls.** Zoom, Meet, and Teams compress your screen, and small pointers smear into the background. "Do you see where I'm pointing?" stops being a question.
- **Teaching, pair programming, and streaming.** Students, teammates, and viewers can follow along without you narrating every click.
- **Product videos and App Store previews.** A consistent, branded pointer color looks deliberate in marketing footage.
- **Usability testing.** Recordings of test sessions are much easier to review when you can see what the participant is aiming at.
- **Low vision and tired eyes.** Bigger, higher-contrast pointers help anyone who loses the pointer, without digging through Accessibility settings each time.
- **Big, high-resolution, or multi-monitor setups.** Find the pointer instantly on a 5K display or across three screens.
- **Dark mode and busy backgrounds.** A light or colored pointer stays visible on dark apps, photos, maps, and video editors.
- **Helping someone remotely.** Make the pointer obvious when you're guiding a family member or customer through their own Mac.

Presets make the switching fast: keep "Default" for everyday work, and flip to your own recording or presenting preset right before you hit record or share. App rules can even do it for you while a recording app is open.

## Installation

### Requirements

- macOS 14 (Sonoma) or later, Apple Silicon or Intel. Version 1.4.3, the last free-with-everything release, ran on macOS 11.

### Download

1. Download [`WheresMyMouse.dmg`](https://wheresmymouse.com/download) from wheresmymouse.com. Amore hosts the releases; updates after that arrive in the app.
2. Open it and drag **Where's My Mouse.app** onto the **Applications** shortcut.
3. Open it. Releases are signed with Developer ID and notarized by Apple, so macOS opens them normally.
4. Look for the pointer icon in your menu bar.

### Allow color changes

Size works right away. Colors need **Full Disk Access**, because macOS only lets apps with it change the accessibility pointer settings. The menu shows a banner with buttons until it's granted:

1. **System Settings → Privacy & Security → Full Disk Access**
2. Click **+**, choose **Where's My Mouse** in Applications, and turn it on.

### Build from source

Needs Xcode 26 or later (Swift 6.2, for AmoreKit). `build.sh` builds with SwiftPM (`Package.swift`) and downloads Sparkle itself, checksum-verified.

```bash
cd WheresMyMouse
./scripts/setup-signing.sh   # optional, once per Mac: keeps Full Disk Access across rebuilds
./build.sh --install         # builds, copies to /Applications, launches
```

`./build.sh --dmg` also makes `dist/WheresMyMouse.dmg`. `./build.sh` alone puts the app at `dist/Where's My Mouse.app`. `ARCH=universal ./build.sh` builds for both Apple Silicon and Intel.

Until Amore's values replace the `REPLACE_WITH_…` placeholders in `Resources/Info.plist`, builds run with updates off and everything locked, and `--dmg`, `--notarize` and `--release` refuse to run.

### Releasing

1. In Amore, set up the app (bundle ID `com.wheresmymouse.WheresMyMouse`) and copy three values into `Resources/Info.plist`: the Sparkle feed URL (`SUFeedURL`), the Sparkle public key (`SUPublicEDKey`) and the licensing public key (`AmoreLicensingPublicKey`). Back up the Sparkle private key: if it changes, installed copies stop updating.
2. Bump `CFBundleShortVersionString` and `CFBundleVersion` in `Resources/Info.plist`.
3. `./build.sh --release`: a universal, Developer ID signed build, handed to `amore release`, which notarizes it, makes the DMG, signs the update and publishes it to the appcast.
4. Put the same feed URL in `FEED` in `worker/index.js` once, and deploy the site: wheresmymouse.com/download then always points at the newest release.

`.github/workflows/release.yml` is a manual fallback that builds a notarized DMG in CI.

## Website

`site/` is the promo page at [wheresmymouse.com](https://wheresmymouse.com), served by Cloudflare Workers static assets (`wrangler.jsonc`). Deploy with `npx wrangler deploy`. `worker/index.js` counts page views and downloads, and where they came from, in a D1 database (`wheresmymouse-stats`, schema in `worker/schema.sql`) and serves them at [wheresmymouse.com/stats](https://wheresmymouse.com/stats). A daily cron (`worker/asc.js`) adds the Mac App Store's numbers from Apple's sales reports. [TRACKING.md](TRACKING.md) explains how counting works and [LINKS.md](LINKS.md) has the tagged links to use when sharing the site. `site-redirect/` is a tiny Worker that 301-redirects whereismymouse.com to it (`cd site-redirect && npx wrangler deploy`).

## How it works

| Feature | How | Permission |
|---|---|---|
| Size | `CGSSetCursorScale` (private CoreGraphics). Goes past System Settings' 4× limit up to 15× (the window server ignores 16× and above; Apple's own redraw code caps at 10×, so the app re-applies the size after color changes); the app saves up to 4× to the system and re-applies larger sizes on launch | none |
| 16–30× | A click-through window draws the pointer and follows the mouse; the real pointer is hidden (`SetsCursorInBackground` + `CGDisplayHideCursor`). Always an arrow (no hand or text cursor) | none |
| Fill / outline color | `_AXInterfaceSetCursorColorFill/Outline` to save, then `AXFCursorRegisterAll` to redraw the pointer images (private HIServices / AccessibilityFoundation, same calls System Settings uses) | **Full Disk Access**: macOS rejects writes to `com.apple.universalaccess` without it |

These are private macOS APIs, so a future macOS update could break them.

**Signing.** `scripts/setup-signing.sh` creates a self-signed "WheresMyMouse Self-Signed" certificate in your login keychain, and `build.sh` signs with it automatically. That gives your build a stable identity, so Full Disk Access survives rebuilds. Without it, builds are ad-hoc signed and you re-grant Full Disk Access after every build. Override with `SIGN_IDENTITY="Developer ID Application: …"`.

## Project structure

```
WheresMyMouse/
├── Sources/
│   ├── WheresMyMouseApp.swift   # App entry, MenuBarExtra, menu bar icon
│   ├── CursorController.swift   # Private API calls for size, color, permission check
│   ├── OverlayPointer.swift     # The drawn pointer for 16–30×
│   ├── PointerStore.swift       # State, presets, app rules, launch at login
│   ├── Preset.swift             # Preset, app rule and color models
│   ├── RecipeMenu.swift         # Recipes menu and wheresmymouse://recipe links
│   ├── Recipes.swift            # Generated by scripts/build_recipes.py
│   ├── Unlock.swift             # The $9.99 Unlock: Amore checkout and license
│   ├── Updates.swift            # Sparkle
│   └── MenuView.swift           # The menu UI
├── Resources/                   # Info.plist, AppIcon.icns
├── scripts/
│   ├── setup-signing.sh         # Local signing certificate
│   ├── make_icon.swift          # Draws the app icon
│   ├── snapshot-menu.sh         # Renders the menu to docs/menu*.png
│   └── make_social.swift        # Draws docs/social-preview.png
├── spike/                       # The experiments that proved each approach
├── Package.swift                # SwiftPM: AmoreKit, Sparkle
└── build.sh
```

## License

Version 2.0 and later is proprietary; all rights reserved. Versions up to 1.4.3 were released under the MIT License. See [LICENSE](LICENSE).
