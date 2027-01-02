// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the app's SSH client, which it reaches a container on a remote
// host and an SSH host with (see app/host/CLAUDE.md, at the repository's root): the real one
// (RealSshClient), which runs the system's ssh; a mock of it, in an app started with
// --mock-hosts (MockSshClient); and the one that the tests script (ScriptedSshClient).
// SshClientProvider says which of them the app uses.
//
// It logs in with a key of the app's own (publicKey), and trusts only the host keys it was told
// to (trust). To a host whose key it doesn't have yet, it connects with connectUnverified, and
// from then on with connect.
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { SshTarget } from '../host-target/sshTarget.ts';
import { AppKey } from './appKey.main.ts';
import type { UnverifiedConnection } from './unverified-connection/unverifiedConnection.main.ts';

export abstract class SshClient {
  // The user the app logs in as, on an SSH host, where site/host.sh creates it, and in its
  // container, whose Dockerfile does. A container added before that has claude in its line
  // instead (see HostLine), which still logs in.
  static readonly USER = 'floqix';

  // The app's data folder, which its key is in.
  protected readonly folder: string;

  // The SSH client of the app whose files are in its data folder (folder).
  constructor(folder: string) {
    this.folder = folder;
  }

  // The app's own public key, for the command that authorizes it on a host, as
  // "ssh-ed25519 AAAA… floqix-app", which it generates the first time it's asked for. It rejects
  // with what kept it from being generated. That takes no host, so a mock of the client gives the
  // app's own key too.
  publicKey() {
    return AppKey.publicKey(this.folder);
  }

  // Trusts target's host key at each of its addresses from now on, and no other key there.
  abstract trust(target: SshTarget): Promise<void>;

  // Logs in to target, at the first of its addresses that answers, trusting only its host
  // key, and resolves with ssh once it has started, joined to what the app's key is
  // authorized to run there, or rejects with what kept it from starting.
  abstract connect(target: SshTarget): Promise<ConnectCommand>;

  // Logs in to the SSH server at address, on port, whose host key the app doesn't have yet:
  // it takes the one it's shown, for whoever asked to check (see UnverifiedConnection), and
  // trusts it only for this. It rejects with what kept ssh from starting.
  abstract connectUnverified(address: string, port: number): Promise<UnverifiedConnection>;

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
