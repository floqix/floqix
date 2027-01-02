import type { MountSettings } from './MountSettings.ts';
import type { PortBindings } from './PortBindings.ts';

// The parts of what Docker says of a container that setup reads. Docker says null for a list or a
// map it hasn't got, which setup reads with ?. and ??, as a missing value is.
export interface Container {
  Id: string;
  Image: string;
  Config: { Image: string; Env?: string[] };
  State: { Running: boolean };
  HostConfig: {
    Binds?: string[];
    Mounts?: MountSettings[];
    PortBindings?: PortBindings;
  };
  // The volumes and folders it has mounted, whichever of the two lists above they came from.
  Mounts?: { Source?: string; Destination: string }[];
  NetworkSettings: { Ports?: PortBindings };
}
