// Runs in the main process (see the top of main.ts): the system's ssh program, which the
// app reaches a remote host with, as host/CLAUDE.md (at the repository's root) plans.
//
// This is where the app depends on the operating system for it, as the user agreed: it runs
// the ssh that's installed, and its ssh-keygen (see AppKey), found on the PATH as git is
// (see Worktrees in host/src/worktrees/worktrees.ts). Windows 10 and later come with
// OpenSSH's client (C:\Windows\System32\OpenSSH\ssh.exe), macOS has always had it, and most
// Linux systems have it, in openssh-client. Where there's none, it fails to start with
// ENOENT, which Add a container says (see ContainerProblems). Every system's ssh is
// OpenSSH, so it takes the same options everywhere and prints the same errors.
import { spawn } from 'node:child_process';
import { AppKey } from './appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';

export class Ssh {
  // The user the app logs in as, on an SSH host, where site/host.sh creates it, and in its
  // container, whose Dockerfile does. A container added before that has claude in its line
  // instead (see HostLine), which still logs in.
  static readonly USER = 'floqix';

  // How long ssh waits for the host to answer before it times out, in seconds.
  private static readonly CONNECT_TIMEOUT_S = 10;

  // How often ssh checks that the host is still there once it's connected, in seconds, and
  // how many checks in a row may go unanswered before it disconnects: a connection the
  // app keeps to a host (see HostConnection) can go dead without closing, as when the
  // local machine sleeps, and then it ends within 45 seconds, so the app connects again.
  private static readonly ALIVE_INTERVAL_S = 15;
  private static readonly ALIVE_COUNT = 3;

  // Logs in to host on port as user with the app's own key, and nothing of the user's, as
  // the security review asked: it reads no ssh config (-F none), offers only the app's key
  // (-i, IdentitiesOnly), and none from an agent, forwards nothing, runs no local command,
  // and trusts only the host keys the app has pinned (KnownHosts.pin), or given knownHosts,
  // those in that known_hosts file, never asking about one it doesn't know (BatchMode). It
  // asks for no terminal (-T) and no command: the key authorized there then runs the app's
  // connect command, which is all it can run in a container (see ContainerCommand), and on
  // a Linux host unless it's given another (see run). The app's files are in its data
  // folder (folder). windowsHide stops Windows from opening a console window for it.
  static connect(folder: string, user: string, host: string, port: number, knownHosts?: string) {
    return spawn('ssh', Ssh.args(folder, user, host, port, knownHosts), { windowsHide: true });
  }

  // Logs in to host on port as user, as connect does, but the first time, when the app has
  // no host key pinned for it yet: it trusts the one the host shows, which it keeps in
  // knownHosts, a file of its own, for the app to check against the host's proof of its
  // pairing code (see PairingAttempt) before it pins it.
  static pair(folder: string, knownHosts: string, user: string, host: string, port: number) {
    return spawn('ssh', Ssh.pairingArgs(folder, knownHosts, user, host, port), { windowsHide: true });
  }

  // Logs in to host on port as user, as connect does, and runs command there, a script for its
  // shell, as the app may on a Linux host (see SshHost). It trusts only the host keys in the
  // known_hosts file knownHosts, or when acceptsNew is set, the host key it's presented with,
  // which it keeps in that file, as pair does. ssh itself prints only errors (LogLevel), so
  // all else on its stderr is the command's.
  static run(folder: string, knownHosts: string, acceptsNew: boolean, user: string, host: string, port: number, command: string) {
    const args = acceptsNew ? Ssh.pairingArgs(folder, knownHosts, user, host, port) : Ssh.args(folder, user, host, port, knownHosts);
    return spawn('ssh', ['-o', 'LogLevel=ERROR', ...args, command], { windowsHide: true });
  }

  // What connect hands ssh, for tests.
  static args(folder: string, user: string, host: string, port: number, knownHosts = KnownHosts.file(folder)) {
    return Ssh.argsTrusting(folder, knownHosts, ['StrictHostKeyChecking=yes'], user, host, port);
  }

  // What pair hands ssh, for tests: it takes a key it hasn't seen, and adds no other key
  // the host offers once it's in.
  static pairingArgs(folder: string, knownHosts: string, user: string, host: string, port: number) {
    return Ssh.argsTrusting(folder, knownHosts, ['StrictHostKeyChecking=accept-new', 'UpdateHostKeys=no'], user, host, port);
  }

  // The options that log in to host on port as user with the app's key, trusting the
  // host keys in the known_hosts file knownHostsFile as the options trust say: only
  // those, or a new one too.
  private static argsTrusting(folder: string, knownHostsFile: string, trust: string[], user: string, host: string, port: number) {
    const knownHosts = Ssh.option(knownHostsFile);
    return [
      '-F',
      'none',
      '-T',
      '-i',
      Ssh.path(AppKey.keyFile(folder)),
      '-o',
      'IdentitiesOnly=yes',
      '-o',
      'IdentityAgent=none',
      '-o',
      'BatchMode=yes',
      ...trust.flatMap((option) => ['-o', option]),
      '-o',
      `UserKnownHostsFile=${knownHosts}`,
      '-o',
      `GlobalKnownHostsFile=${knownHosts}`,
      '-o',
      'ForwardAgent=no',
      '-o',
      'ForwardX11=no',
      '-o',
      'ClearAllForwardings=yes',
      '-o',
      'PermitLocalCommand=no',
      '-o',
      `ConnectTimeout=${Ssh.CONNECT_TIMEOUT_S}`,
      '-o',
      `ServerAliveInterval=${Ssh.ALIVE_INTERVAL_S}`,
      '-o',
      `ServerAliveCountMax=${Ssh.ALIVE_COUNT}`,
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
    return `"${Ssh.path(file)}"`;
  }
}
