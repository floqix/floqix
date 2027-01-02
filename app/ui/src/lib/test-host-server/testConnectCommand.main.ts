// What joins the app to the host server of a test (see TestHostServer), in place of docker exec or
// ssh running host-server connect on a host (see ConnectCommand): a connection to the server's
// socket, which that command makes too, but from the test's own process. So no test starts a
// program to connect, which takes seconds on a busy machine, and would count towards how long the
// app gives a host to answer. The command has tests of its own, in app/host/src/main.test.ts.
import { once } from 'node:events';
import net from 'node:net';
import { PassThrough } from 'node:stream';
import type { ConnectCommand } from '../interfaces/ConnectCommand.main.ts';

export class TestConnectCommand implements ConnectCommand {
  // The connection both ways, as the command's input and output are.
  readonly stdin: net.Socket;
  readonly stdout: net.Socket;
  // It never has anything to say, as it has reached the server.
  readonly stderr = new PassThrough();

  private constructor(socket: net.Socket) {
    this.stdin = socket;
    this.stdout = socket;
  }

  // One that has reached the server that listens at socketPath.
  static async to(socketPath: string) {
    const socket = net.connect(socketPath);
    await once(socket, 'connect');
    return new TestConnectCommand(socket);
  }

  // Ends the connection, as the command does as it's killed.
  kill() {
    this.stdout.destroy();
    return true;
  }

  // Ends it, and resolves once it has ended.
  async end() {
    if (this.stdout.closed) return;
    const closed = once(this.stdout, 'close');
    this.kill();
    await closed;
  }
}
