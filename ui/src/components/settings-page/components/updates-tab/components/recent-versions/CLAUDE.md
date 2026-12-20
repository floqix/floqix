# RecentVersions

The list of recent versions under the Updates tab's card, to go back to an earlier version when a new one has a problem. Each row has its version, the day it came out and What's new; the version you run says so, and the one the update banner stays closed for says Skipped. An older version has Go back, and a newer one Update.

- The user picked this in a design review, over a row in the card that goes back one version, the banner saying that a release was withdrawn, and offering to go back where the app crashes.
- As the user asked, the list has the latest release, then the releases before it from the last two weeks, or the two before it, whichever are more. It never goes back past 1.2.0: the versions before were called Agentic IDE, kept their sessions in another folder, and have an unsigned Windows installer, which Smart App Control won't run.
- Go back asks first, then opens the release on GitHub, to download the installer there, as Update does, since installing isn't built yet. Installing it over a newer version works, and leaves the app's data alone. Going back keeps the banner closed for the version you left until a newer one is out, as the banner's ✕ does. The popup's Report a problem opens a new issue about the version you left, as the Updates tab's does.
- A copy run from source runs `package.json`'s 0.1.0, older than every release, so it has nothing to go back to. Started with `--app-version=<version>`, such as `--app-version=1.3.0`, it takes itself to run that version, to try going back.
