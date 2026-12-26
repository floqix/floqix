// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's SSH, which it reaches a container on a remote host and an SSH host with,
// as app/host/CLAUDE.md (at the repository's root) plans. It logs in with a key of the app's
// own (publicKey) and trusts only the host keys it was told to (trust), both kept in the app's
// data folder, so it reads and changes nothing of the user's own SSH. A host whose key it
// doesn't have yet, it logs in to for the first time with firstLogin, and from then on with
// connect.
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
import type { HostTarget } from '../hostLine.ts';
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import { AnsweringAddress } from './answeringAddress.main.ts';
import { AppKey } from './appKey.main.ts';
import { FirstLogin } from './firstLogin.main.ts';
import { KnownHosts } from './knownHosts.main.ts';
import { SshArguments } from './sshArguments.main.ts';

// What an SSH server is reached by: the user to log in as, its addresses and its host key.
type SshTarget = Extract<HostTarget, { kind: 'ssh' }>;

export type { FirstLogin };

export class Ssh {
  // The user the app logs in as, on an SSH host, where site/host.sh creates it, and in its
  // container, whose Dockerfile does. A container added before that has claude in its line
  // instead (see HostLine), which still logs in.
  static readonly USER = 'floqix';

  private readonly folder: string;

  // The SSH of the app whose files are in its data folder (folder).
  constructor(folder: string) {
    this.folder = folder;
  }

  // The app's own public key, for the command that authorizes it on a host, as
  // "ssh-ed25519 AAAA… floqix-app", generated the first time it's asked for. It rejects with
  // what kept it from being generated.
  publicKey() {
    return AppKey.publicKey(this.folder);
  }

  // Trusts target's host key at each of its addresses from now on, and no other key there.
  trust(target: SshTarget) {
    return KnownHosts.pin(this.folder, target);
  }

  // Logs in to target, at the first of its addresses that answers, trusting only its host
  // key, and resolves with ssh once it has started, joined to what the app's key is
  // authorized to run there, or rejects with what kept it from starting.
  async connect(target: SshTarget): Promise<ConnectCommand> {
    const at = await AnsweringAddress.of(target.addresses);
    await this.trust(target);
    // windowsHide stops Windows from opening a console window for it.
    const child = spawn('ssh', SshArguments.trustingPinned(this.folder, target.user, at), { windowsHide: true });
    await once(child, 'spawn');
    return child;
  }

  // Logs in to the SSH server at address, on port, whose host key the app doesn't have yet:
  // it takes the one it's shown, for whoever asked to check (see FirstLogin), and trusts it
  // only for this. It rejects with what kept ssh from starting.
  firstLogin(address: string, port: number) {
    return FirstLogin.start(this.folder, Ssh.USER, { host: address, port });
  }

  // Whether said, what ssh said as it ended, means that the SSH server hasn't authorized the
  // app's key.
  static refusedKey(said: string) {
    return said.toLowerCase().includes('permission denied');
  }

  // Whether said, what ssh said as it ended, means that the SSH server showed another host
  // key than the one the app trusts there.
  static showedAnotherKey(said: string) {
    return said.includes('Host key verification failed');
  }
}
