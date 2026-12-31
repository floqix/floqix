import { ChangeNotifier } from '@/lib/changeNotifier';
import { BusyScenario } from './busyScenario';
import type { DemoScenario } from './demoScenario';
import { FailingScenario } from './failingScenario';
import { NoEventsScenario } from './noEventsScenario';
import { OfflineHostScenario } from './offlineHostScenario';
import { QuietScenario } from './quietScenario';

// Every DemoScenario, in the order they're offered over a demo, and the one picked, which all the
// demos share, so that each option is tried on the same events.
export class DemoScenarios {
  static readonly ALL: DemoScenario[] = [new QuietScenario(), new BusyScenario(), new OfflineHostScenario(), new FailingScenario(), new NoEventsScenario()];

  private static readonly changes = new ChangeNotifier();
  private static current = DemoScenarios.ALL[0];

  // The one picked, for a component that's drawn again when another is.
  static usePicked() {
    return ChangeNotifier.useValue(DemoScenarios.changes, DemoScenarios.picked);
  }

  // Picks the one called label.
  static pick(label: string) {
    DemoScenarios.current = DemoScenarios.ALL.find((scenario) => scenario.label === label) ?? DemoScenarios.current;
    DemoScenarios.changes.notify();
  }

  private static readonly picked = () => DemoScenarios.current;
}
