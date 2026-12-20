// The parts of what Docker says of a container that setup reads.
export interface Container {
  Id: string;
  Image: string;
  Config: { Image: string; Env?: string[] | null };
  State: { Running: boolean };
  HostConfig: {
    Binds?: string[] | null;
    Mounts?: { Target: string }[] | null;
    PortBindings?: Record<string, { HostPort?: string }[] | null> | null;
  };
  NetworkSettings: { Ports?: Record<string, { HostPort?: string }[] | null> | null };
}
