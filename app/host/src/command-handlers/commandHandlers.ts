// The commands host-server has, each carried out by a handler of its own, in a folder with its
// input and output.
//
// Every command loads all of the handlers, to ask each whether the command is its own. The host
// server is most of this program, though, so the two handlers that run it, ServeCommandHandler and
// StdioCommandHandler, load it only as they're carried out. So the others start in about half the
// time, above all connect, which the app waits for each time it connects to a host.
import { ServerLog } from '../server-log/serverLog.ts';
import { AuthorizeCommandHandler } from './authorize/authorizeCommandHandler.ts';
import type { CommandHandler } from './commandHandler.ts';
import type { CommandInput } from './commandInput.ts';
import { CommandOutput } from './commandOutput.ts';
import { ConnectCommandHandler } from './connect/connectCommandHandler.ts';
import { InstallServiceCommandHandler } from './install-service/installServiceCommandHandler.ts';
import { OpenLinkCommandHandler } from './open-link/openLinkCommandHandler.ts';
import { RunCommandHandler } from './run/runCommandHandler.ts';
import { ServeCommandHandler } from './serve/serveCommandHandler.ts';
import { SetupCommandHandler } from './setup/setupCommandHandler.ts';
import { StdioCommandHandler } from './stdio/stdioCommandHandler.ts';

export class CommandHandlers {
  private static readonly HANDLERS: CommandHandler[] = [
    new ServeCommandHandler(),
    new ConnectCommandHandler(),
    new StdioCommandHandler(),
    new SetupCommandHandler(),
    new AuthorizeCommandHandler(),
    new InstallServiceCommandHandler(),
    new OpenLinkCommandHandler(),
    new RunCommandHandler(),
  ];

  // Has the handler that given matches carry it out, or says how to run host-server when
  // none does.
  static async handle(given: CommandInput): Promise<CommandOutput> {
    for (const handler of CommandHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    ServerLog.write('run it as host-server, to serve, host-server connect, or host-server setup "<the app\'s key>"');
    return new CommandOutput(2);
  }
}
