// Runs in the main process (see updateInstaller.main.ts): picks which of electron-updater's
// updaters installs a version of the app in place of this copy, or none. That depends on
// the system and on how the copy was installed, as each system installs apps its own way
// (see "Operating systems" in app/ui/CLAUDE.md), and this is the one place installing a
// version branches by system. How each kind installs one is in its own file:
// - Windows: NsisUpdaterKind.
// - macOS: MacUpdaterKind.
// - Linux: AppImageUpdaterKind for an AppImage, which names the file it runs from in
//   APPIMAGE, and DebUpdaterKind for a copy installed from the .deb, which electron-builder
//   marks with a package-type file in the app's resources. The AppImage counts first, as
//   one built beside the .deb carries that file too.
// A copy run from source installs none on any system: it's updated with git.
//
// It needs nothing from Electron, so its test runs in Node.
import { AppImageUpdaterKind } from './appImageUpdaterKind.main.ts';
import { DebUpdaterKind } from './debUpdaterKind.main.ts';
import { MacUpdaterKind } from './macUpdaterKind.main.ts';
import { NsisUpdaterKind } from './nsisUpdaterKind.main.ts';

export class UpdaterKinds {
  // The kind for a copy of the app running on system, Node's name for it, such as
  // win32, which is installed (packaged), as a copy run from source isn't, with appImage,
  // the file an AppImage runs from, or undefined when it isn't one, and packageType, what
  // electron-builder's package-type file says the copy was installed from, such as deb,
  // or undefined when it has none. null when the copy can't install a version itself.
  static of(system: string, packaged: boolean, appImage?: string, packageType?: string) {
    if (!packaged) return null;
    if (system === 'win32') return new NsisUpdaterKind();
    if (system === 'darwin') return new MacUpdaterKind();
    if (system !== 'linux') return null;
    if (appImage) return new AppImageUpdaterKind();
    return packageType === 'deb' ? new DebUpdaterKind() : null;
  }
}
