import type { DemoChoice } from '../interfaces/DemoChoice';

// What comes of the update in a demo: the new version installs (InstallsScenario), which each demo
// starts with, it can't be installed (FailsScenario), or it installs and comes with a new Electron
// (NewElectronScenario). DemoScenarios has one of each.
export abstract class DemoScenario implements DemoChoice {
  // What it's called, over the demo.
  abstract readonly label: string;

  readonly fails: boolean = false;
  readonly hasNewElectron: boolean = false;
}
