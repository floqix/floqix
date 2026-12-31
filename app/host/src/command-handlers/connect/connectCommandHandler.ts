// host-server connect: joins this program's input and output to the server, for the app,
// which runs it through ssh and docker exec -i, until the app or the server closes its end.
// Once the server's has closed, input is let go of, and the program ends when what the
// server sent last has gone out.
//
// The container's SSH server runs this whatever command it's asked for. Only an app that took
// the container for an SSH host asks for one, so it's told which it reached instead.
import net from 'node:net';
import { ServerLog } from '../../server-log/serverLog.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { WrongHostKind } from '../../protocol/wrongHostKind.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { ConnectCommandOutput } from './connectCommandOutput.ts';

export class ConnectCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'connect' && given.args.length === 0;
  }

  async handle() {
    // sshd sets it to the command that was asked for, if any.
    if (process.env.SSH_ORIGINAL_COMMAND) {
      ServerLog.write(WrongHostKind.messageOf(ServerSettings.KIND));
      return new ConnectCommandOutput(false);
    }
    return ConnectCommandHandler.join();
  }

  // Joins the two, and resolves once either has closed its end.
  private static join() {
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
