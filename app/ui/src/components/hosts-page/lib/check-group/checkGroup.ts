// The group a check of a host is in on its page, named at its left for what needs it (see
// HostCheck): the app (FloqixGroup), Claude (ClaudeGroup), or everything that runs on the
// machine (MachineGroup). Each is a class that extends this one, made once.
export abstract class CheckGroup {
  // Its name, as its heading says it.
  abstract name(): string;
}
