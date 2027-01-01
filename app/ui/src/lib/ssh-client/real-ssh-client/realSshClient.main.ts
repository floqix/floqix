// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's SSH client, as the system's ssh. It keeps the app's key and the host keys
// it trusts in the app's data folder, so it reads and changes nothing of the user's own SSH.
//
// This is where the app depends on the operating system for it, as the user agreed: it runs
// the ssh that's installed, and its ssh-keygen (see AppKey), found on the PATH as git is
// (see Worktrees in app/host/src/worktrees/worktrees.ts). Windows 10 and later come with
// OpenSSH's client (C:\Windows\System32\OpenSSH\ssh.exe), macOS has always had it, and most
// Linux systems have it, in openssh-client. Where there's none, it fails to start with
// ENOENT, which the steps that set a host up say (see SetupProblems). Every system's ssh is
// OpenSSH, so it takes the same options everywhere and prints the same errors.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import type { SshTarget } from '../../host-target/sshTarget.ts';
import { AnsweringAddress } from './answeringAddress.main.ts';
import { AppKey } from './appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';
import { RealUnverifiedConnection } from './realUnverifiedConnection.main.ts';
import { SshArguments } from './sshArguments.main.ts';
import { SshClient } from '../sshClient.main.ts';
import type { UnverifiedConnection } from '../unverified-connection/unverifiedConnection.main.ts';

export class RealSshClient extends SshClient {
  private readonly folder: string;

  // The SSH client of the app whose files are in its data folder (folder).
  constructor(folder: string) {
    super();
    this.folder = folder;
  }

  // It generates the key the first time it's asked for.
  publicKey() {
    return AppKey.publicKey(this.folder);
  }

  trust(target: SshTarget) {
    return KnownHosts.pin(this.folder, target);
  }

  async connect(target: SshTarget): Promise<ConnectCommand> {
    const at = await AnsweringAddress.of(target.addresses);
    await this.trust(target);
    // windowsHide stops Windows from opening a console window for it.
    const child = spawn('ssh', SshArguments.trustingPinned(this.folder, target.user, at), { windowsHide: true });
    await once(child, 'spawn');
    return child;
  }

  connectUnverified(address: string, port: number): Promise<UnverifiedConnection> {
    return RealUnverifiedConnection.open(this.folder, SshClient.USER, { host: address, port });
  }
}
