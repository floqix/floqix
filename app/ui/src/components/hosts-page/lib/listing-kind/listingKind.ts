// The kind of a row of the Hosts page's table (see HostListing): the local machine
// (LocalMachineKind), a container (ContainerKind), or an SSH host (SshHostKind). Each is a class
// that extends this one, made once, and says what's its own.
export abstract class ListingKind {
  // What runs the host's processes, as the help of a check of them says it.
  abstract machineWords(): string;
}
