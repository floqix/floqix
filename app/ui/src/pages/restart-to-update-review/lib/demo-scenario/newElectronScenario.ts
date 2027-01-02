import { DemoScenario } from './demoScenario';

// The new version installs, and it's built on a newer Electron, so replacing Floqix's own code alone
// isn't enough.
export class NewElectronScenario extends DemoScenario {
  readonly label = 'It has a new Electron';
  override readonly hasNewElectron = true;
}
