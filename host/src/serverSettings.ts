// Where the host server listens and what it runs with, from its environment, which the tests
// and linux/floqix set. The container leaves all but UPDATE_CLAUDE to the defaults, here and
// in Processes.
import { Protocol, type HostKind } from './protocol.ts';

export class ServerSettings {
  // The socket the server listens at.
  static readonly SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';

  // The folder the server keeps its records in.
  static readonly DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';

  // The program claude is given as its browser, when it isn't the container's.
  static readonly BROWSER = process.env.HOST_SERVER_BROWSER || undefined;

  // What the server runs on, which it tells an app that expected the other (see Handshake).
  static readonly KIND: HostKind = Protocol.HOST_KINDS.find((kind) => kind === process.env.HOST_SERVER_KIND) ?? 'container';

  // Which build of the server this is, as the app that starts it as its local backend names it.
  static readonly BUILD = process.env.HOST_SERVER_BUILD || undefined;

  // Whether claude and its programs run with the environment of a terminal of the user's
  // (see LoginEnvironment).
  static readonly LOGIN = Boolean(process.env.HOST_SERVER_LOGIN);

  // Whether the server updates Claude Code as it starts (see ClaudeUpdate), as in the
  // container. A Linux host's is the user's own, for them to update.
  static readonly UPDATE_CLAUDE = Boolean(process.env.HOST_SERVER_UPDATE_CLAUDE);
}
