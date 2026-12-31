// The host-server command's log: what it does goes to stderr, which docker logs shows.
export class ServerLog {
  static write(message: string) {
    console.error(`host-server: ${message}`);
  }
}
