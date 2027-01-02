import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { DemoSituation } from './demoSituation';

// A container that was just added, where there hasn't been a session yet.
export class NoEventsSituation extends DemoSituation {
  readonly label = 'No events yet';
  readonly about = 'garden is a container that was just added. The first Refresh brings in the events of a first message, as if you had sent one there.';

  newHost() {
    return new DemoHost({
      host: { id: 6, name: 'garden', address: 'garden.lan', reach: 'floqix@garden.lan:2222 ssh-ed25519 AAAA' },
      status: Availabilities.HEALTHY,
      version: DemoHost.LATEST,
      health: SampleHealth.passing(Date.now() - 15_000),
      bus: new DemoEventBus(),
    });
  }
}
