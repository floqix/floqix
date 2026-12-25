// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a connection to the app's local backend (see LocalBackend), as the command that
// joins the app to a host server is one elsewhere (see ConnectCommand): what's written to
// its stdin goes to the backend, and what the backend sends comes on its stdout.
import net from 'node:net';
import { PassThrough } from 'node:stream';
import type { ConnectCommand } from '../hostServerConnection.main.ts';

export class BackendSocket implements ConnectCommand {
  readonly stdin: net.Socket;
  readonly stdout: net.Socket;
  // It says nothing, as what goes wrong comes from the socket.
  readonly stderr = new PassThrough();

  private constructor(socket: net.Socket) {
    this.stdin = socket;
    this.stdout = socket;
  }

  // A connection to the backend at address, or undefined when none answers there.
  static connect(address: string) {
    return new Promise<BackendSocket | undefined>((resolve) => {
      const socket = net.connect(address);
      socket.once('connect', () => resolve(new BackendSocket(socket)));
      socket.once('error', () => resolve(undefined));
    });
  }

  kill() {
    this.stdin.destroy();
    return true;
  }
}
