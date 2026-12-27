# EarlyDevelopmentBanner

The banner at the top of the centre panel that says "Floqix is in early development.", with Report a problem, which opens a new issue on GitHub with the app's version and operating system filled in, and a ✕. It's one of the places Floqix says it's early (see "Early development" in the repository's `CLAUDE.md`).

- As the user chose, an installed copy shows it from its first start until you close it, and the ✕ hides it for good, even after the app restarts. A copy run from source shows it only when started with `--early-development-banner`, so a developer's copy and the e2e tests' screenshots don't.
- It looks like the update banner (see `src/components/update-banner/CLAUDE.md`), and when both show, the update banner is under it.
- Settings' Updates tab says the same, with its own Report a problem, so it's still there once the banner is closed (see `src/components/settings-page/CLAUDE.md`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `narrowest.png`: the banner in the narrowest window, Report a problem under its words.
- `shown.png`: the banner, with Report a problem and a ✕.
