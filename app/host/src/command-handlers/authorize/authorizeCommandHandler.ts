// host-server authorize <key>: authorizes an app's key on the host server's own SSH server, as
// setup runs it, in the container or on an SSH host, and prints the server's host key.
import { AppKey } from '../../app-key/appKey.ts';
import { PairingCodes } from '../../pairing-codes/pairingCodes.ts';
import { PairingCode } from '../../pairing-codes/pairing-code/pairingCode.ts';
import { ServerLog } from '../../server-log/serverLog.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { SshServer } from '../../ssh-server/sshServer.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';
import { AuthorizeCommandInput } from './authorizeCommandInput.ts';

export class AuthorizeCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'authorize';
  }

  // Authorizes the app's key, keeping the pairing code that came with it, if any, first, so
  // the app finds it once it can log in, and prints the SSH server's host key once the
  // server, which ServeCommandHandler starts once there's a key, accepts connections.
  async handle(given: CommandInput) {
    const input = new AuthorizeCommandInput(given);
    const key = AppKey.of(input.key);
    if (!key) {
      ServerLog.write("that isn't an app's SSH key");
      return new CommandOutput(2);
    }
    if (input.code !== undefined) {
      const valid = PairingCode.of(input.code);
      if (!valid) {
        ServerLog.write("FLOQIX_PAIRING isn't a pairing code");
        return new CommandOutput(2);
      }
      new PairingCodes(ServerSettings.DATA).offer(key, valid);
    }
    const sshServer = new SshServer(ServerSettings.DATA);
    const hostKey = sshServer.authorize(key);
    if (!(await sshServer.acceptsConnections())) {
      ServerLog.write("the SSH server didn't start: its log says why");
      return new CommandOutput(1);
    }
    console.log(hostKey);
    return new CommandOutput(0);
  }
}
