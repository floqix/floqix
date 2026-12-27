// What a host server says to an app that expected the other kind of host, such as one adding
// an SSH host that reached the app's container. The app finds these words in what the server
// says (see WrongHostKind in the app's src/lib/), so change the two together.
import type { HostKindMessages } from './interfaces/HostKindMessages.ts';
import type { HostKind } from './protocol.ts';

export class WrongHostKind {
  private static readonly MESSAGES: HostKindMessages = {
    container: "This is Floqix's container, not an SSH host.",
    'ssh-host': "This is an SSH host, not Floqix's container.",
    'local-machine': "This is the local machine, not a container or an SSH host.",
  };

  // What a host server that runs on kind says.
  static messageOf(kind: HostKind) {
    return WrongHostKind.MESSAGES[kind];
  }
}
