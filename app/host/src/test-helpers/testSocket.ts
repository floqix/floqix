// A socket of a test's own, for a host server to listen on. Node listens on a named pipe on
// Windows, where the tests run too, for what is a Unix socket on Linux, where the server runs,
// and a pipe's path has a form of its own.
import os from 'node:os';
import path from 'node:path';

export class TestSocket {
  private static made = 0;

  // The path of one that no other test has.
  static newPath() {
    const name = `host-server-test-${process.pid}-${++TestSocket.made}`;
    return process.platform === 'win32' ? `\\\\.\\pipe\\${name}` : path.join(os.tmpdir(), `${name}.sock`);
  }
}
