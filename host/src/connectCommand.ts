// host-server connect: joins this program's input and output to the server, for the app,
// which runs it through ssh and docker exec -i, until the app or the server closes its end.
// Once the server's has closed, input is let go of, and the program ends when what the
// server sent last has gone out.
import net from 'node:net';
import { ServerLog } from './serverLog.ts';
import { ServerSettings } from './serverSettings.ts';

export class ConnectCommand {
  static run() {
    const socket = net.connect(ServerSettings.SOCKET);
    socket.on('connect', () => {
      process.stdin.pipe(socket);
      socket.pipe(process.stdout);
    });
    socket.on('error', (error) => {
      ServerLog.write(`can't reach the server at ${ServerSettings.SOCKET}: ${error.message}`);
      process.exitCode = 1;
    });
    socket.on('close', () => process.stdin.destroy());
    // The app's end has gone, as when ssh drops, so nothing more can go out.
    process.stdout.on('error', () => socket.destroy());
  }
}
