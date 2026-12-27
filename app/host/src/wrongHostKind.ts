// What a host server says to an app that expected the other kind of host, such as one adding
// an SSH host that reached the app's container. The app finds these words in what the server
// says (see WrongHostKind in the app's src/lib/), so change the two together.
export class WrongHostKind {
  // What one in the app's container says, as one on a kind it doesn't know does, since the
  // server takes that for the container (see ServerSettings.KIND).
  private static readonly CONTAINER = "This is Floqix's container, not an SSH host.";

  // What one says, by the kind of host it runs on (see Protocol.HOST_KINDS).
  private static readonly MESSAGES = new Map([
    ['container', WrongHostKind.CONTAINER],
    ['ssh-host', "This is an SSH host, not Floqix's container."],
    ['local-machine', "This is the local machine, not a container or an SSH host."],
  ]);

  // What a host server that runs on kind says.
  static messageOf(kind: string) {
    return WrongHostKind.MESSAGES.get(kind) ?? WrongHostKind.CONTAINER;
  }
}
