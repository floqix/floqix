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
    Mounts?: { Target: string }[];
    PortBindings?: PortBindings;
  };
  NetworkSettings: { Ports?: PortBindings };
}
