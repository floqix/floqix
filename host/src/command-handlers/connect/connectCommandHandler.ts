// host-server connect: joins this program's input and output to the server, for the app,
// which runs it through ssh and docker exec -i, until the app or the server closes its end.
// Once the server's has closed, input is let go of, and the program ends when what the
// server sent last has gone out.
import net from 'node:net';
import { ServerLog } from '../../serverLog.ts';
import { ServerSettings } from '../../serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { ConnectCommandOutput } from './connectCommandOutput.ts';

export class ConnectCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'connect' && given.args.length === 0;
  }

  handle() {
    return new Promise<ConnectCommandOutput>((resolve) => {
      let reached = true;
      const socket = net.connect(ServerSettings.SOCKET);
      socket.on('connect', () => {
        process.stdin.pipe(socket);
        socket.pipe(process.stdout);
      });
      socket.on('error', (error) => {
        ServerLog.write(`can't reach the server at ${ServerSettings.SOCKET}: ${error.message}`);
        reached = false;
      });
      socket.on('close', () => {
        process.stdin.destroy();
        resolve(new ConnectCommandOutput(reached));
      });
      // The app's end has gone, as when ssh drops, so nothing more can go out.
      process.stdout.on('error', () => socket.destroy());
    });
  }
}
