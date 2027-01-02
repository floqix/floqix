import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoSituation } from './demoSituation';

// A container that ran out of memory, so that claude exited in three sessions at once, which its
// health and its events each show a part of.
export class LowMemorySituation extends DemoSituation {
  private static readonly RAN_OUT_MS = 6 * 60_000;
  private static readonly BEFORE_MS = 10 * 60_000;

  readonly label = 'Low memory';
  readonly about =
    'nightly is a container that ran out of memory six minutes ago. Claude exited in the middle of a turn in three sessions, so the metadata of the three newest events says "state": "exited".';

  newHost() {
    const now = Date.now();
    const turns = new SampleTurns();
    const events = [...turns.past(now - LowMemorySituation.BEFORE_MS, 41), ...turns.cutOff(now - LowMemorySituation.RAN_OUT_MS, 3)];
    return new DemoHost({
      host: { id: 2, name: 'nightly', address: '10.0.4.35', reach: 'floqix@10.0.4.35:2222 ssh-ed25519 AAAA' },
      status: Availabilities.UNHEALTHY,
      version: DemoHost.LATEST,
      health: SampleHealth.lowOnMemory(now - 25_000),
      bus: new DemoEventBus(turns, events, true),
    });
  }
}
