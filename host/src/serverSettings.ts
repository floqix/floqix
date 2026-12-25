// Where the host server listens and what it runs with, from its environment, which the tests
// and linux/floqix set. The container leaves it to the defaults, here and in Processes.
export class ServerSettings {
  // The socket the server listens at.
  static readonly SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';

  // The folder the server keeps its records in.
  static readonly DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';

  // The program claude is given as its browser, when it isn't the container's.
  static readonly BROWSER = process.env.HOST_SERVER_BROWSER || undefined;

  // Whether claude and its programs run with the environment of a terminal of the user's
  // (see LoginEnvironment).
  static readonly LOGIN = Boolean(process.env.HOST_SERVER_LOGIN);
}
