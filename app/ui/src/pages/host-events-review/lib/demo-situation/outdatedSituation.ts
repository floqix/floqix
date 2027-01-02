import { Availabilities } from '@/lib/availability/availabilities';
import { DemoHost } from '../demo-host/demoHost';
import { SampleHealth } from '../demo-host/sampleHealth';
import { DemoSituation } from './demoSituation';

// An SSH host whose host server is from before it kept the events that its bus receives, and from
// before it said what each health check found.
export class OutdatedSituation extends DemoSituation {
  readonly label = 'Outdated host server';
  readonly about = "lab is an SSH host with version 1.8.0 of the host server, which doesn't keep its events: versions from 1.9.0 on do. Update to 1.12.0 updates it.";

  newHost() {
    return new DemoHost({
      host: { id: 5, name: 'lab', address: 'lab.lan', reach: 'sam@lab.lan:2222 ssh-ed25519 AAAA', linux: { user: 'sam', port: 2222 } },
      status: Availabilities.HEALTHY,
      version: '1.8.0',
      update: DemoHost.LATEST,
      health: SampleHealth.passingUnsaid(Date.now() - 50_000),
    });
  }
}
