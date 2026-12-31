import type { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoScenario } from './demoScenario';

// An SSH host went offline 25 minutes ago, and its sessions have gone on since.
export class OfflineHostScenario extends DemoScenario {
  readonly label = 'SSH host offline';

  override offlineHosts(turns: SampleTurns, now: number) {
    return [{ name: 'build-box', since: now - 25 * 60_000, missed: turns.at(now, [21.4, 2.3]) }];
  }
}
