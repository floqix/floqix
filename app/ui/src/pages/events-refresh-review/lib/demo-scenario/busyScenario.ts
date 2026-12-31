import { DemoScenario } from './demoScenario';

// Several sessions at work, whose events come every few seconds.
export class BusyScenario extends DemoScenario {
  readonly label = 'Busy';
  override readonly busy = true;
}
