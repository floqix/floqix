import { DemoSystem } from './demoSystem';

// macOS, where Squirrel.Mac replaces Floqix once it has quit, and opens it again even when that fails.
// The times are for Apple silicon. An Intel Mac can take several times as long.
export class MacSystem extends DemoSystem {
  readonly label = 'macOS';
  readonly closesAfter = 0.4;
  readonly opensAfter = 8;
  readonly restartClosesAfter = 0.3;
  readonly restartOpensAfter = 2;
  readonly smallWindowAfter = 3;
  readonly beforeItCloses = 'Floqix closes.';
  readonly onceItCloses = 'The new version is put in place, with nothing on screen.';
}
