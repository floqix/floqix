import type { DemoHost } from './DemoHost.ts';

// What an option draws for a host that has an update is given: the host, and what opens
// its update (onUpdate).
export interface HostMarkProps {
  host: DemoHost;
  onUpdate: () => void;
}
