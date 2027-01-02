import { DemoSystem } from './demoSystem';

// Windows, where an installer replaces Floqix. Starting it takes a second or two, while Windows scans
// it, and it opens nothing when it fails.
export class WindowsSystem extends DemoSystem {
  readonly label = 'Windows';
  readonly closesAfter = 1.2;
  readonly opensAfter = 15;
  readonly restartClosesAfter = 0.1;
  readonly restartOpensAfter = 1.2;
  readonly smallWindowAfter = 2.5;
  readonly beforeItCloses = 'Floqix starts the installer.';
  readonly onceItCloses = 'The installer replaces Floqix, with nothing on screen.';
  override readonly installerWindowUntil = 12.3;
  override readonly reopensAfterFailure = false;
}
