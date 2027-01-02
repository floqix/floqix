import { ChangeNotifier } from '@/lib/changeNotifier';
import type { DemoSituation } from './demoSituation';
import { HealthySituation } from './healthySituation';
import { LocalMachineSituation } from './localMachineSituation';
import { LowMemorySituation } from './lowMemorySituation';
import { NeverReachedSituation } from './neverReachedSituation';
import { NoEventsSituation } from './noEventsSituation';
import { OfflineSituation } from './offlineSituation';
import { OutdatedSituation } from './outdatedSituation';

// Every DemoSituation, in the order they're offered over a demo, and the one picked, which all the
// demos share, so that each option is tried on the same one.
export class DemoSituations {
  static readonly ALL: readonly DemoSituation[] = [
    new HealthySituation(),
    new LowMemorySituation(),
    new OfflineSituation(),
    new NeverReachedSituation(),
    new OutdatedSituation(),
    new NoEventsSituation(),
    new LocalMachineSituation(),
  ];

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
