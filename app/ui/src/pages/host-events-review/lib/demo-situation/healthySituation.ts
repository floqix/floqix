import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoSituation } from './demoSituation';

// An SSH host where all is well, and sessions have worked for days.
export class HealthySituation extends DemoSituation {
  readonly label = 'Healthy';
  readonly about = 'build-box is an SSH host where sessions have worked for days. Refresh brings in new events the first few times.';

  newHost() {
    const now = Date.now();
    const turns = new SampleTurns();
    return new DemoHost({
      host: { id: 1, name: 'build-box', address: 'build-box.lan', reach: 'dev@build-box.lan:2222 ssh-ed25519 AAAA', linux: { user: 'dev', port: 2222 } },
      status: Availabilities.HEALTHY,
      version: DemoHost.LATEST,
      health: SampleHealth.passing(now - 40_000),
      bus: new DemoEventBus(turns, turns.past(now, 76)),
    });
  }
}
