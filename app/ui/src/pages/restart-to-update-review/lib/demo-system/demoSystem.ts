import type { DemoChoice } from '../interfaces/DemoChoice';

// An operating system that a demo shows the update on, with when each thing happens there, in seconds
// after Floqix is told to restart. The times are from updating 1.11.0 to 1.12.0 on GitHub's runners,
// rounded, each the middle one of several runs. DemoSystems has one of each: Windows, macOS, and Linux
// with the .deb and with the AppImage.
export abstract class DemoSystem implements DemoChoice {
  // What it's called, over the demo.
  abstract readonly label: string;

  // When Floqix's window closes, and when the new version's is on screen.
  abstract readonly closesAfter: number;
  abstract readonly opensAfter: number;

  // The same for a restart that installs nothing.
  abstract readonly restartClosesAfter: number;
  abstract readonly restartOpensAfter: number;

  // How long a copy of Floqix takes to show a small window, from when it's started.
  abstract readonly smallWindowAfter: number;

  // What goes on until Floqix's window closes, and from then on.
  abstract readonly beforeItCloses: string;
  abstract readonly onceItCloses: string;

  // When the installer's own window goes, where there's an installer that can show one. It shows as
  // Floqix's closes.
  readonly installerWindowUntil?: number;

  // Whether Floqix is closed by the time an install can fail, and if so, whether the system then opens
  // the version that was there.
  readonly closesToInstall: boolean = true;
  readonly reopensAfterFailure: boolean = true;
}
