import type { Availability } from '../../../../lib/availability/availability.ts';
import type { Host, HostHealth } from '../../../../lib/bridge.ts';
import type { DemoEventBus } from '../demo-host/demoEventBus.ts';

// How a DemoHost is as its demo starts.
export interface DemoHostOptions {
  // The container or SSH host, left out for the local machine.
  host?: Host;
  status: Availability;
  // The version of its host server, once the app has connected to it, and the one it has an update to.
  version?: string;
  update?: string;
  health: HostHealth;
  // Its host server's event bus, left out while the host server is from before it kept its events.
  bus?: DemoEventBus;
  // When the app last read its events, of one that's offline, if it has since Floqix started.
  eventsReadAt?: number;
}
