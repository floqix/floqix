// How the app reaches a host, as Add a container, Add a host and Reconnect find it (see
// HostSetupSteps): its address, and the reach and linux that Host has, left out as there.
export interface HostAddress {
  address: string;
  reach?: string;
  linux?: { user: string; port: number };
}
