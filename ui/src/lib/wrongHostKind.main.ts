// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether a host server said that the app reached the wrong kind of host: its
// container where the app expected an SSH host, or the other way round. The words are the
// host server's (see WrongHostKind in host/src/, at the repository's root), so change the two
// together.
export class WrongHostKind {
  // Whether said, what a host server said, means that it runs in the app's container, where
  // the app expected an SSH host.
  static isContainer(said: string) {
    return said.includes("This is Floqix's container, not an SSH host");
  }

  // Whether said, what a host server said, means that it runs on an SSH host, where the app
  // expected its container.
  static isSshHost(said: string) {
    return said.includes("This is an SSH host, not Floqix's container");
  }
}
