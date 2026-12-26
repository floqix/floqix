// host-server install-service: on an SSH host, gives the systemd service that runs the server the
// unit that goes with the server's files. packaging/ssh-host/install.sh, beside src/, runs it for
// a server that updates itself, in place of setup, which would restart it.
import { SshHostSetup } from '../../host-server-setup/ssh-host/sshHostSetup.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';

export class InstallServiceCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'install-service' && given.args.length === 0;
  }

  async handle() {
    new SshHostSetup(ServerSettings.COMMAND, ServerSettings.BUILD).installService();
    return new CommandOutput(0);
  }
}
