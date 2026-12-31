// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the app's SSH client, which it reaches a container on a remote
// host and an SSH host with (see app/host/CLAUDE.md, at the repository's root): the real one
// (RealSshClient), which runs the system's ssh; a mock of it, in an app started with
// --mock-hosts (MockSshClient); and the one that the tests script (ScriptedSshClient).
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { SshTarget } from '../host-target/sshTarget.ts';

export abstract class SshClient {
  // The user the app logs in as, on an SSH host, where site/host.sh creates it, and in its
  // container, whose Dockerfile does. A container added before that has claude in its line
  // instead (see HostLine), which still logs in.
  static readonly USER = 'floqix';

  // Logs in to target, at the first of its addresses that answers, trusting only its host
  // key, and resolves with ssh once it has started, joined to what the app's key is
  // authorized to run there, or rejects with what kept it from starting.
  abstract connect(target: SshTarget): Promise<ConnectCommand>;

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
