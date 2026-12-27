// Runs in the main process (see UpdaterKinds): how a copy installed on a Mac installs a
// version. electron-updater downloads the version's zip and hands it to Squirrel.Mac, the
// framework Electron apps update themselves with there, which installs it as the app restarts
// or quits. As the user asked, Macs update in place too, now that the release workflow signs
// every Mac build with the user's Developer ID (see "Signing on macOS" in app/ui/CLAUDE.md),
// as Squirrel.Mac takes only a version signed with the same Developer ID as the one running.
//
// A copy signed only ad hoc, as npm run installers makes one on a Mac, fails to install a
// version, and offers its release on GitHub then. So does one opened from the disk image
// rather than dragged to Applications first, as macOS runs it from a read-only folder, and any
// copy going back to 1.8.0 or earlier, which have no zip, as they're signed only ad hoc. Once
// Squirrel.Mac has the version, it installs it as the app quits even if you then close its
// banner, as it can't let go of it.
import { UpdaterKind } from './updaterKind.main.ts';

export class MacUpdaterKind extends UpdaterKind {
  newUpdater({ MacUpdater }: typeof import('electron-updater')) {
    return new MacUpdater();
  }
}
