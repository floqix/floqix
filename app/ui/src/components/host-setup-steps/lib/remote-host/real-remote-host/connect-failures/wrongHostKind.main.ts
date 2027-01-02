// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether a host server said that the app reached the wrong kind of host: its
// container where the app expected an SSH host, or the other way round. The words are the
// host server's (see Protocol.wrongHostKind in app/host/src/protocol/, at the repository's root),
// so change the two together.
export class WrongHostKind {
  private static readonly SAID = ["This is Floqix's container, not an SSH host", "This is an SSH host, not Floqix's container"];

  // Whether said, what a host server answered hello with, means that it runs on the kind of
  // host that the app didn't expect.
  static isSaid(said: string) {
    return WrongHostKind.SAID.some((each) => said.includes(each));
  }
}
