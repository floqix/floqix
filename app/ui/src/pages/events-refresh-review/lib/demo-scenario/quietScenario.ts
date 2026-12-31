import { DemoScenario } from './demoScenario';

// Nothing has come for a few minutes, and nothing does until you send a message.
export class QuietScenario extends DemoScenario {
  readonly label = 'Quiet';
}
