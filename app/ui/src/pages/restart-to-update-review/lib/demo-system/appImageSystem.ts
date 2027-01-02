import { DemoSystem } from './demoSystem';

// Linux with the AppImage, which Floqix replaces before it closes.
export class AppImageSystem extends DemoSystem {
  readonly label = 'Linux (AppImage)';
  readonly closesAfter = 0.2;
  readonly opensAfter = 2;
  readonly restartClosesAfter = 0.1;
  readonly restartOpensAfter = 2;
  readonly smallWindowAfter = 0.7;
  readonly beforeItCloses = 'Floqix replaces its AppImage.';
  readonly onceItCloses = 'The new version starts, with nothing on screen.';
  override readonly closesToInstall = false;
}
