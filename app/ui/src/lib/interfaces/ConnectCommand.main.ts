import type { Readable, Writable } from 'node:stream';

// What joins the app to a host server: docker exec or ssh running host-server connect
// (see LocalContainer.connect and SshClient.connect), started, whose stdin and stdout are the
// connection's and whose stderr says what went wrong, or a mock of them (see
// MockHostServer). The connection ends as its output does, and kill ends it, saying whether
// it could.
export interface ConnectCommand {
  stdin: Writable;
  stdout: Readable;
  stderr: Readable;
  kill(): boolean;
}
