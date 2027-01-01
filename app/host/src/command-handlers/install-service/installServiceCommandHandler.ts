// host-server install-service: on an SSH host, gives the systemd service that runs the server the
// unit that goes with the server's files. packaging/ssh-host/install.sh, beside src/, runs it for
// a server that updates itself, in place of setup, which would restart it.
import { SshHost } from '../../host/ssh-host/sshHost.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';

export class InstallServiceCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'install-service' && given.args.length === 0;
  }

  async handle() {
    new SshHost().installService();
    return new CommandOutput(0);
  }
}
