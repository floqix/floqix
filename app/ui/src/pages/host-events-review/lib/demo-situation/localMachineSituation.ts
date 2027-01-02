import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoSituation } from './demoSituation';

// The local machine, whose host server runs as part of the app, beside the app's own event bus.
export class LocalMachineSituation extends DemoSituation {
  readonly label = 'Local machine';
  readonly about = "Your local machine has a host server too, with an event bus of its own. The app's own event bus isn't on this page.";

  newHost() {
    const now = Date.now();
    const turns = new SampleTurns();
    return new DemoHost({
      status: Availabilities.HEALTHY,
      health: SampleHealth.passing(now - 40_000, true),
      bus: new DemoEventBus(turns, turns.past(now, 58)),
    });
  }
}
