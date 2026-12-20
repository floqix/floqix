# UpdateBanner

The banner at the top of the centre panel that offers the latest version of the app: "Floqix 1.2.0 is available.", with What's new, which opens a popup of what changed, as the release's notes on GitHub list it, Update, and a ✕. As the user asked, it shows whenever the latest release is a version other than the one running, whether newer or older, over the chat or the page the sidebar opened.

- The user picked this design in a design review, over a row at the sidebar's foot, a pill in the title bar and the app's version turning into the button.
- As the user asked, the ✕ hides the banner, even after the app restarts, until a version newer than the one you closed it on is out: neither that version nor an older one shows it again. Settings' Updates tab still shows the one you closed (see `src/components/settings-page/components/updates-tab/CLAUDE.md`). Going back to an earlier version from the Updates tab keeps the banner closed for the version you left in the same way.
- Installing isn't built yet, as the user asked to start with what the app shows, so Update opens the release on GitHub, to download the installer there.
- Only an installed copy of the app looks for the latest release: a little after it starts, then every four hours, at the repository's latest release, which leaves out drafts and pre-releases. A copy run from source looks only when started with `--check-updates`, and as it runs `package.json`'s 0.1.0, which no release is, the banner always offers it the latest release.
