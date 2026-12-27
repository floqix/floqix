// How the app reaches a host, from the line that says it (see HostLine.read): the app's
// container on the local machine (LocalMachineTarget), which it reaches through Docker itself;
// a host it reaches over SSH (SshTarget); or none, where the line doesn't say how (NoTarget).
export abstract class HostTarget {
  // The addresses the app reaches it at over SSH, each on its port, the first first: none for
  // the container on the local machine, which it reaches through Docker, nor where the line
  // doesn't say how to reach a host.
  abstract readonly addresses: { host: string; port: number }[];
}
