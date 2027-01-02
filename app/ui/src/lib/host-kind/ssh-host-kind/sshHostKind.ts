import { CommandSystems } from '../../command-system/commandSystems.ts';
import { HostKind } from '../hostKind.ts';
import { SshHostCommand } from './sshHostCommand.ts';

// An SSH host, where Claude runs directly, as one of its users (see HostKind).
export class SshHostKind extends HostKind {
  readonly text = 'ssh-host';
  readonly noun = 'host server';
  readonly expected = 'the host you ran the command on';
  readonly download = 'about 60 MB';
  readonly systems = [CommandSystems.LINUX];
  // Only root can listen on a lower port, and the SSH server runs as you.
  readonly lowestPort = 1024;

  command(appKey: string, code: string, port: number) {
    return SshHostCommand.of(appKey, code, port);
  }
}
