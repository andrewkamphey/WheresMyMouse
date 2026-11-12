# Featuring nominations

Paste-ready nominations for App Store editors, and the two updates they're built around. Drafted 2026-11-10, the day after the Mac App Store launch. The launch itself went out without a nomination, so each nomination below is timed to an update.

Source: Apple's [Getting featured](https://developer.apple.com/app-store/getting-featured/) page and the [nomination help page](https://developer.apple.com/help/app-store-connect/manage-featuring-nominations/nominate-your-app-for-featuring/).

## How nominating works

- **Where:** App Store Connect → Apps → Where's My Mouse? → sidebar **Featuring → Nominations**. Account Holder, Admin, App Manager or Marketing role.
- **Lead time:** at least 3 weeks before the publish date (the help page; the overview page says 2). Apple suggests up to 3 months ahead "for wider featuring consideration".
- **Types:** App Launch, App Enhancements, New Content.
- **Workflow:** Save as Draft, then Submit Nomination. After submitting you can't change the type or related apps.
- **Fields:** name, type, description, publish date (one day or a range), related apps, platforms, countries, localizations, In-App Event, up to 5 supplemental URLs, Helpful Details.
- **Artwork:** if editors are interested, Apple may email Admin, App Manager and Marketing users for promotional artwork ([guidelines](https://help.apple.com/asc/appspromoart/)). Have layered sources of the icon and a key image ready.
- **Not on Mac:** In-App Events are iPhone and iPad only, so leave that field empty.

**Supplemental URLs:** don't send editors to wheresmymouse.com. Its main button is the direct download, which is outside the App Store. Use these instead:

1. The App Store page: https://apps.apple.com/us/app/wheres-my-mouse/id6828732862?mt=12
2. A TestFlight public link to the update's build, so editors can try it before release.
3. The launch video: https://wheresmymouse.com/assets/launch.mp4 (or the app preview, once there is one).
4. A shared folder of screenshots and artwork.

## Nomination A: winter holidays (submit by Nov 11, 2026)

Built around **v1.1** (below). Submit the nomination first, then the build.

| Field | Value |
|---|---|
| Name | Holiday pointer looks (1.1) |
| Type | New Content |
| Publish date | Range: Dec 2, 2026 to Jan 3, 2027 |
| Related apps | None |
| Platforms | macOS |
| Countries | All (preselected) |
| Localizations | English (preselected) |
| In-App Event | None (not available on Mac) |

**Description:**

> Where's My Mouse? 1.1 brings holiday looks to the pointer. A new In Season shelf at the top of the Recipes menu changes through the year. For December it holds [six] new winter Cursor Recipes, including Evergreen, Festival of Lights, Gingerbread and Midnight Gold, alongside Candy Cane and Winter Frost. [In Season looks are free for everyone.]
>
> The holidays are when people record year-end videos, teach the last classes of the term, present year-in-review decks and help family with their Macs over a video call. A festive, easy-to-see pointer makes all of that friendlier, and app rules switch back to a plain look automatically when a recording or call app opens.
>
> The shelf keeps going after the holidays: Lunar New Year in February, then spring, summer and autumn looks, so the app has something new each season.

**Helpful Details:**

> Where's My Mouse? is made by one independent developer. It began in October 2026 as a free, open-source Mac app and launched on the Mac App Store on November 9, 2026.
>
> It's a menu bar utility that makes the pointer easy to see during screen recordings, live demos, screen sharing and teaching, and helps anyone who loses the pointer on a big or busy screen. It uses public APIs only, needs no permissions and collects no data. Every control in the menu has a VoiceOver label, and the menu bar icon announces whether it's on or off.
>
> [One sentence on why you built it.]

## Nomination B: Global Accessibility Awareness Day (submit by Feb 20, 2027)

GAAD is Thursday, May 20, 2027. Built around **v1.2** (below). Feb 20 is 3 months ahead, Apple's suggestion; Apr 29 is the 3-week minimum. Attach a TestFlight link to a v1.2 beta.

| Field | Value |
|---|---|
| Name | Accessibility and languages (1.2) |
| Type | App Enhancements |
| Publish date | Range: May 13 to May 27, 2027 |
| Related apps | None |
| Platforms | macOS |
| Countries | All |
| Localizations | All the new languages, plus English |
| In-App Event | None |

**Description:**

> Where's My Mouse? helps people find the pointer. Version 1.2 makes it work for more of them.
>
> • High Visibility Recipes: [five] looks designed for low vision, with strong contrast on light and dark screens. [Free for everyone.]
> • Respects Reduce Motion: with it on, Super shake shows the big pointer at once instead of growing it.
> • Full VoiceOver and keyboard support across the menu and the Unlock screen.
> • The app and its App Store page in [German, French, Spanish, Japanese, Korean, Simplified Chinese and Brazilian Portuguese].
> • Accessibility Nutrition Labels on the App Store page.
>
> A big, high-contrast pointer helps people with low vision, people on large or multiple displays, and anyone following a screen share or a recording. Where's My Mouse? does it with one shortcut, without digging through System Settings.

**Helpful Details:** the same as Nomination A, with a line on accessibility testing: who tried it (for example, a low-vision user or a VoiceOver user) and what changed because of it.

## v1.1: winter holidays (submit for review by Nov 20, 2026)

The first review took 10 days, so submit early and set the version to **Manually release**. Release it on Dec 2, the nomination's first day.

- [ ] **In Season shelf:** a section at the top of the Recipes menu, chosen by date. Dec: the winter recipes. Jan 15 to Feb 20: Lunar New Year. Then spring, summer and autumn.
- [ ] **New winter recipes** (proposed):

  | Name | Size | Fill | Outline |
  |---|---|---|---|
  | Evergreen | 5 | `1E7B34` | `E3262F` |
  | Festival of Lights | 5 | `0038B8` | `E8EEF5` |
  | Kinara | 5 | `009E49` | `B5121B` |
  | Gingerbread | 5 | `A0522D` | `FFFFFF` |
  | Midnight Gold | 6 | `FFD700` | `1D1D1F` |
  | Aurora | 5 | `2EE59D` | `5B2A86` |

- [ ] **Free In Season looks (if you agree):** let free users apply the current season's recipes without saving them as presets. Keep their sizes at 5× or below, inside the free tier.
- [ ] **Ask for a rating:** `requestReview` after the app is turned on for the 5th time, at most once per version. Ratings and reviews are one of the editors' criteria.
- [ ] **App preview video:** 15 to 30 seconds, cut from `site/assets/launch.mp4` or recorded fresh. Upload it with the 1.1 version.
- [ ] **Version:** `MARKETING_VERSION = 1.1.0`, `CURRENT_PROJECT_VERSION = 2` in `AppStore.xcconfig`.
- [ ] **What's New** text matching the nomination.
- [ ] **Optional holiday offer:** a lower Unlock price from Dec 2 to Jan 3 (scheduled price change or offer codes in App Store Connect).

## v1.2: accessibility and languages (beta by Feb 20, release May 13, 2027)

- [ ] **Localize the app** with a String Catalog, and the App Store page (name, subtitle, description, keywords, screenshots) for each language. Use human review for at least the store text.
- [ ] **High Visibility Recipes** built for low vision, for example yellow on black, black on yellow, white on black.
- [ ] **Reduce Motion:** Super shake skips its grow animation when `NSWorkspace.shared.accessibilityDisplayShouldReduceMotion` is on (`Sources/SuperShake.swift`).
- [ ] **VoiceOver and keyboard audit** of the menu, the Unlock sheet and the app rules Open panel.
- [ ] **Accessibility Nutrition Labels** in App Store Connect, only for features you've tested.
- [ ] **TestFlight public link** for the nomination.

## Timeline

| Date | Step |
|---|---|
| Nov 11, 2026 | Submit Nomination A |
| Nov 20 | Submit v1.1 for review, manual release |
| Dec 2 | Release v1.1 |
| Jan 16, 2027 | Optional: a New Content nomination for Lunar New Year (Feb 6) |
| Feb 20 | v1.2 beta on TestFlight; submit Nomination B |
| Apr 29 | Last day for Nomination B (3-week minimum) |
| Early May | Submit v1.2 for review, manual release |
| May 13 to 20 | Release v1.2 before GAAD (May 20) |

## Open questions

1. Should In Season (and later High Visibility) recipes be free for everyone, or stay behind the Unlock?
2. Run a holiday price on the Unlock? If so, what price?
3. What's the one-sentence story of why you built it?
4. Which languages for v1.2, and human translation or machine translation with review?
5. Do you want a press page (wheresmymouse.com/press) with artwork and no download pitch, to use as a supplemental URL?
