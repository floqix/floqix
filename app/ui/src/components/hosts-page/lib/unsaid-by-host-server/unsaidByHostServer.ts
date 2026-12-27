// What a host server is too old to say of its health checks (see HostChecks.unsaidBy), as its
// host's page says it (OutdatedNote): anything of them, as one from before them is
// (ChecksUnsaid), or what each of them found (ResultsUnsaid). Each is a class that extends this
// one.
export abstract class UnsaidByHostServer {
  // What the page says of the host server, after its name and version.
  abstract sentence(): string;

  // What updating it does, after the button that does it.
  abstract updateWords(): string;
}
