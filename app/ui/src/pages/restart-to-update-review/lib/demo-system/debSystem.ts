import { DemoSystem } from './demoSystem';

// Linux with the .deb, which is installed before Floqix closes, once you've entered your password. The
// time it takes you to enter it isn't counted.
export class DebSystem extends DemoSystem {
  readonly label = 'Linux (.deb)';
  readonly closesAfter = 7;
  readonly opensAfter = 7.6;
  readonly restartClosesAfter = 0.1;
  readonly restartOpensAfter = 1;
  readonly smallWindowAfter = 0.4;
  readonly beforeItCloses = "The package installs, once you've entered your password.";
  readonly onceItCloses = 'The new version starts, with nothing on screen.';
  override readonly closesToInstall = false;
}
