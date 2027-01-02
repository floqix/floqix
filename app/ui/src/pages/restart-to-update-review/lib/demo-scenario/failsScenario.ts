import { DemoScenario } from './demoScenario';

// The new version can't be installed, such as when another program keeps one of Floqix's files open.
export class FailsScenario extends DemoScenario {
  readonly label = 'It fails';
  override readonly fails = true;
}
