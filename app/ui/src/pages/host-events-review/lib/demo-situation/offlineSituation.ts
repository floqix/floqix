import { Availabilities } from '@/lib/availability/availabilities';
import { DemoEventBus } from '../demo-host/demoEventBus';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { SampleTurns } from '../sample-turns/sampleTurns';
import { DemoSituation } from './demoSituation';

// An SSH host that the app can't reach now, and read the events of before.
export class OfflineSituation extends DemoSituation {
  private static readonly READ_MS = 130 * 60_000;

  readonly label = 'Offline';
  readonly about = "gpu-01 is an SSH host that went offline after Floqix had read its events. Refresh can't reach it. Reconnect brings it back, with what it received meanwhile.";

  newHost() {
    const now = Date.now();
    const turns = new SampleTurns();
    return new DemoHost({
      host: { id: 3, name: 'gpu-01', address: '10.0.4.21', reach: 'dev@10.0.4.21:2222 ssh-ed25519 AAAA', linux: { user: 'dev', port: 2222 } },
      status: Availabilities.OFFLINE,
      version: DemoHost.LATEST,
      health: SampleHealth.offline('ssh: connect to host 10.0.4.21 port 2222: Connection timed out'),
      bus: new DemoEventBus(turns, turns.past(now, 34)),
      eventsReadAt: now - OfflineSituation.READ_MS,
    });
  }
}
