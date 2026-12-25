// host-server connect: joins this program's input and output to the server, for the app,
// which runs it through ssh and docker exec -i, until the app or the server closes its end.
// Once the server's has closed, input is let go of, and the program ends when what the
// server sent last has gone out.
//
// The container's SSH server runs this whatever command it's asked for. Only an app that took
// the container for an SSH host asks for one, so it's told which it reached instead.
import net from 'node:net';
import { ServerLog } from './serverLog.ts';
import { ServerSettings } from './serverSettings.ts';
import { WrongHostKind } from './wrongHostKind.ts';

export class ConnectCommand {
  static run() {
    // sshd sets it to the command that was asked for, if any.
    if (process.env.SSH_ORIGINAL_COMMAND) {
      ServerLog.write(WrongHostKind.messageOf(ServerSettings.KIND));
      process.exitCode = 1;
      return;
    }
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
