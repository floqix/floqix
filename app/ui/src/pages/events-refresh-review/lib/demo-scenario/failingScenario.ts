import { DemoScenario } from './demoScenario';

// The page last read the events two minutes ago, and every read has failed since.
export class FailingScenario extends DemoScenario {
  readonly label = 'Reading fails';
  override readonly failingForMs = 2 * 60_000;
}
