import { ChangeNotifier } from '@/lib/changeNotifier';
import type { DemoSituation } from './demoSituation';
import { NewLocalSituation } from './newLocalSituation';
import { NewRemoteSituation } from './newRemoteSituation';
import { RunningSituation } from './runningSituation';

// Every DemoSituation, in the order they're offered over a demo, and the one picked, which all the
// demos share, so that each option is tried on the same one.
export class DemoSituations {
  static readonly ALL: readonly DemoSituation[] = [new NewLocalSituation(), new NewRemoteSituation(), new RunningSituation()];

  private static readonly changes = new ChangeNotifier();
  private static current = DemoSituations.ALL[0];

  // The one picked, for a component that's drawn again when another is.
  static usePicked() {
    return ChangeNotifier.useValue(DemoSituations.changes, DemoSituations.picked);
  }

  // Picks the one called label.
  static pick(label: string) {
    DemoSituations.current = DemoSituations.ALL.find((situation) => situation.label === label) ?? DemoSituations.current;
    DemoSituations.changes.notify();
  }

  private static readonly picked = () => DemoSituations.current;
}
