import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoSituation } from './demoSituation';

// A container that the app hasn't reached since Floqix started, so it knows none of its events.
export class NeverReachedSituation extends DemoSituation {
  readonly label = 'Offline since Floqix started';
  readonly about = "staging is a container that has been offline since Floqix started, so there are no events of it to show. Reconnect brings it back.";

  newHost() {
    const now = Date.now();
    const turns = new SampleTurns();
    return new DemoHost({
      host: { id: 4, name: 'staging', address: 'staging.lan', reach: 'floqix@staging.lan:2222 ssh-ed25519 AAAA' },
      status: Availabilities.OFFLINE,
      health: SampleHealth.offline('ssh: connect to host staging.lan port 2222: Connection refused'),
      bus: new DemoEventBus(turns, turns.past(now, 21)),
    });
  }
}
