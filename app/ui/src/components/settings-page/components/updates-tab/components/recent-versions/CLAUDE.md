# RecentVersions

The list of recent versions under the Updates tab's card, to go back to an earlier version when a new one has a problem. Each row has its version, the day it was released and What's new; the version you run says so, and the one the update banner stays closed for says Skipped. An older version has Go back, and a newer one Update.

- The user picked this in a design review, over a row in the card that goes back one version, the banner saying that a release was withdrawn, and offering to go back where the app crashes.
- As the user asked, the list has the latest release, then the releases before it from the last two weeks, or the two before it, whichever are more. It never goes back past 1.2.0: the versions before were called Agentic IDE, kept their sessions in another folder, and have an unsigned Windows installer, which Smart App Control won't run.
- Go back asks first. Then, where the app installs a version itself and the version's release carries the update files that takes, as the releases made since in-place updates were added do, it downloads the version, which Restart to update puts in place of the one you have, as Update does (see `UpdateButton` in `src/components/CLAUDE.md`), and its row says how far that has come. Otherwise it opens the release on GitHub, to download the installer there. Installing it over a newer version works, and leaves the app's data alone. Going back keeps the banner closed for the version you left until a newer one is out, as the banner's ✕ does. The dialog's Report a problem opens a new issue about the version you left, as the Updates tab's does.
- A copy run from source runs `package.json`'s 0.1.0, older than every release, so it has nothing to go back to. Started with `--app-version=<version>`, such as `--app-version=1.3.0`, it takes itself to run that version, to try going back.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `go-back-asks.png`: Go back asking first, saying it opens the release on GitHub.
- `go-back-asks-in-place.png`: Go back asking first where the app installs a version itself, saying it downloads it to restart into.
- `listed.png`: the recent versions, the one running saying You have this and the older ones Go back.
- `skipped.png`: after going back, the version left saying Skipped, with Update.
