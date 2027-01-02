// How the app reaches a host, as Add a container, Add a host and Reconnect find it (see
// HostSetupSteps): its address, and the reach and linux that Host has, left out as there; and
// for a container, the host's folder that it has mounted (mount), '' when it has none, or left
// out when the app can't tell, as it wasn't asked to mount one.
export interface HostAddress {
  address: string;
  reach?: string;
  mount?: string;
  linux?: { user: string; port: number };
}
