// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the arguments that the app hands ssh (see SshClient), which log it in with its own
// key and nothing of the user's, as the security review asked: it reads no ssh config (-F
// none), offers only the app's key (-i, IdentitiesOnly), and none from an agent, forwards
// nothing, runs no local command, and trusts only the host keys in the app's own files, never
// asking about one it doesn't know (BatchMode). It asks for no terminal (-T) and no command:
// the key authorized there runs the app's connect command, which is all it can run.
import { AppKey } from '../appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';

// Where an SSH server listens: its host, and its port there.
type Address = { host: string; port: number };

export class SshArguments {
  // How long ssh waits for the host to answer before it times out, in seconds.
  private static readonly CONNECT_TIMEOUT_S = 10;

  // How often ssh checks that the host is still there once it's connected, in seconds, and
  // how many checks in a row may go unanswered before it disconnects: a connection the
  // app keeps to a host (see HostConnection) can go dead without closing, as when the
  // local machine sleeps, and then it ends within 45 seconds, so the app connects again.
  private static readonly ALIVE_INTERVAL_S = 15;
  private static readonly ALIVE_COUNT = 3;

  // Logs in as user at an address, trusting only the host keys the app has pinned (see
  // KnownHosts), with the app's files in its data folder (folder).
  static trustingPinned(folder: string, user: string, at: Address) {
    return SshArguments.trusting(['StrictHostKeyChecking=yes'], KnownHosts.file(folder), folder, user, at);
  }

  // Logs in as user at an address the app has no host key for yet, trusting the one it
  // shows, which ssh writes to knownHosts, a known_hosts file that isn't there yet, and no
  // other that the host offers once it's in.
  static trustingFirst(folder: string, knownHosts: string, user: string, at: Address) {
    return SshArguments.trusting(['StrictHostKeyChecking=accept-new', 'UpdateHostKeys=no'], knownHosts, folder, user, at);
  }

  // Logs in as user at an address, trusting the host keys in knownHosts as the options trust
  // say: only those, or a new one too.
  private static trusting(trust: string[], knownHosts: string, folder: string, user: string, { host, port }: Address) {
    const trusted = SshArguments.option(knownHosts);
    return [
      '-F',
      'none',
      '-T',
      '-i',
      SshArguments.path(AppKey.keyFile(folder)),
      '-o',
      'IdentitiesOnly=yes',
      '-o',
      'IdentityAgent=none',
      '-o',
      'BatchMode=yes',
      ...trust.flatMap((option) => ['-o', option]),
      '-o',
      `UserKnownHostsFile=${trusted}`,
      '-o',
      `GlobalKnownHostsFile=${trusted}`,
      '-o',
      'ForwardAgent=no',
      '-o',
      'ForwardX11=no',
      '-o',
      'ClearAllForwardings=yes',
      '-o',
      'PermitLocalCommand=no',
      '-o',
      `ConnectTimeout=${SshArguments.CONNECT_TIMEOUT_S}`,
      '-o',
      `ServerAliveInterval=${SshArguments.ALIVE_INTERVAL_S}`,
      '-o',
      `ServerAliveCountMax=${SshArguments.ALIVE_COUNT}`,
      '-p',
      String(port),
      '-l',
      user,
      host,
    ];
  }

  // A file's path as ssh reads it: with forward slashes, which it takes on Windows too,
  // and each % doubled, as ssh would read one as the start of a token such as %d.
  private static path(file: string) {
    return file.replaceAll('\\', '/').replaceAll('%', '%%');
  }

  // A file's path as the value of an -o option, in double quotes, as ssh splits an
  // option's value at spaces, which a folder's name may have.
  private static option(file: string) {
    return `"${SshArguments.path(file)}"`;
  }
}
