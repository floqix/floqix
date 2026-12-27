// Runs in the main process (see updateInstaller.main.ts): which of electron-updater's
// updaters installs a version of the app in place of this copy, or none. That depends on
// the system and on how the copy was installed, as each system installs apps its own way
// (see "Operating systems" in app/ui/CLAUDE.md), and this is the one place installing a
// version branches by system:
// - Windows: the copy came from the NSIS installer (see electron-builder.ts), and a new
//   version installs by running its NSIS installer silently as the app restarts.
// - Linux: an AppImage, which names the file it runs from in APPIMAGE, puts the new
//   AppImage in that file's place, with no password. A copy installed from the .deb,
//   which electron-builder marks with a package-type file in the app's resources,
//   installs the new .deb with dpkg, through the system's password prompt, as the user
//   agreed. The AppImage counts first, as one built beside the .deb carries that file too.
// - macOS: electron-updater downloads the version's zip and hands it to Squirrel.Mac, the
//   framework Electron apps update themselves with there, which installs it as the app
//   restarts or quits. As the user asked, Macs update in place too, now that the release
//   workflow signs every Mac build with the user's Developer ID (see "Signing on macOS" in
//   app/ui/CLAUDE.md), as Squirrel.Mac takes only a version signed with the same Developer
//   ID as the one running. A copy signed only ad hoc, as npm run installers makes one on a
//   Mac, fails to install a version, and offers its release on GitHub then, and so does any
//   copy going back to 1.8.0 or earlier, which have no zip, as they're signed only ad hoc.
//   Once Squirrel.Mac has the version, it installs it as the app quits even if you then
//   close its banner, as it can't let go of it.
// A copy run from source installs none on any system: it's updated with git.
//
// It needs nothing from Electron, so its test runs in Node.
import type { AppUpdater } from 'electron-updater';

// Makes one of electron-updater's updaters, from electron-updater once it's loaded.
type UpdaterMaker = (electronUpdater: typeof import('electron-updater')) => AppUpdater;

export class UpdaterKind {
  // Each way a copy can install a version in place, with electron-updater's updater for it.
  static readonly NSIS = new UpdaterKind(({ NsisUpdater }) => new NsisUpdater());
  static readonly MAC = new UpdaterKind(({ MacUpdater }) => new MacUpdater());
  static readonly APP_IMAGE = new UpdaterKind(({ AppImageUpdater }) => new AppImageUpdater());
  static readonly DEB = new UpdaterKind(({ DebUpdater }) => new DebUpdater());

  // Makes electron-updater's updater of this kind.
  readonly newUpdater: UpdaterMaker;

  private constructor(newUpdater: UpdaterMaker) {
    this.newUpdater = newUpdater;
  }

  // The kind for a copy of the app running on system, Node's name for it, such as
  // win32, which is installed (packaged), as a copy run from source isn't, with appImage,
  // the file an AppImage runs from, or undefined when it isn't one, and packageType, what
  // electron-builder's package-type file says the copy was installed from, such as deb,
  // or undefined when it has none. null when the copy can't install a version itself.
  static of(system: string, packaged: boolean, appImage?: string, packageType?: string) {
    if (!packaged) return null;
    if (system === 'win32') return UpdaterKind.NSIS;
    if (system === 'darwin') return UpdaterKind.MAC;
    if (system !== 'linux') return null;
    if (appImage) return UpdaterKind.APP_IMAGE;
    return packageType === 'deb' ? UpdaterKind.DEB : null;
  }
}
