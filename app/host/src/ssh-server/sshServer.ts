// The host server's own SSH server (see CLAUDE.md, beside src/, and sshd_config beside it),
// in the container and on an SSH host alike, through which the app reaches the host server
// from another machine, with a key of the app's own that runs host-server connect and
// nothing else. It runs as the user the host server does, so no one can log in as anyone
// else, and the host's own SSH server, if it has one, has no part in it. It starts only once
// a key has been authorized (see authorize), so until then it accepts no connections, and only
// while no other program has its port, as one can that took it first when the host booted.
//
// It's OpenSSH's sshd, which only the program that called start runs. What another program
// asks of it, such as setup, whether it's listening, it tells by the files in the host
// server's data.
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import { ServerSettings } from '../server-settings/serverSettings.ts';
import { SshKeys } from './sshKeys.ts';
import { SshPidFile } from './sshPidFile.ts';
import { TcpPort } from './tcpPort.ts';

export class SshServer {
  // Where a system has OpenSSH's server: sshd runs only when it's started by its path.
  private static readonly PROGRAMS = ['/usr/sbin/sshd', '/usr/bin/sshd'];

  // The directory that Debian's sshd needs when it runs as root, which only the host's own
  // SSH server's service creates.
  private static readonly ROOT_DIRECTORY = '/run/sshd';

  // How long acceptsConnections waits for the server, in ms.
  private static readonly START_MS = 20_000;

  private readonly keys: SshKeys;
  private readonly pidFile: SshPidFile;
  private readonly log: (message: string) => void;
  private child?: ChildProcess;
  private timer?: NodeJS.Timeout;
  private stopped = false;
  // Whether another program had its port when it last looked.
  private isPortTaken = false;

  // The SSH server of the host server whose data is in the folder dataDir, which tells log what
  // becomes of it.
  constructor(dataDir: string, log: (message: string) => void = () => {}) {
    this.keys = new SshKeys(dataDir);
    this.pidFile = new SshPidFile(dataDir);
    this.log = log;
  }

  // Runs the server for as long as the host server runs, once its host key is there (see
  // authorize), restarting it a second after it ends, as when it crashes. What it says goes to
  // the host server's output, as docker logs or journalctl shows it. Does nothing where
  // there's no SSH server to run, as when the tests run the host server.
  start() {
    if (!fs.existsSync(ServerSettings.SSHD_CONFIG)) return;
    // One that a host that lost power has left would say that the server listens already.
    this.pidFile.remove();
    void this.run();
  }

  // Stops the server, as the host server stops, and doesn't restart it.
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.child?.kill();
    this.pidFile.remove();
  }

  // Authorizes key, an app's public key (see AppKey), to run host-server connect alone, keeping
  // those authorized before, and generates the server's host key the first time. Gives the
  // server's public host key, as hostKey does, for the app to trust.
  authorize(key: string) {
    return this.keys.authorize(key, ServerSettings.CONNECT);
  }

  // The server's public host key, as "ssh-ed25519 AAAA…", without its comment, once authorize has
  // generated it.
  hostKey() {
    return this.keys.publicHostKey();
  }

  // Whether it listens on its port, so that what answers there is this server, and not another
  // program that has taken the port.
  isListening() {
    return this.pidFile.exists();
  }

  // Resolves with whether it accepts connections within 20 seconds, as it does once it has
  // started.
  async acceptsConnections() {
    const until = Date.now() + SshServer.START_MS;
    while (Date.now() < until) {
      if (this.isListening()) return true;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return false;
  }

  // Whether no other program listens on port, so that the server can.
  static canListenOn(port: number) {
    return TcpPort.isFree(port);
  }

  // Starts sshd once the server's host key is there and its port is free, looking again each
  // second until they are.
  private readonly run = async () => {
    const isReady = fs.existsSync(this.keys.hostKeyFile()) && (await this.isPortFree());
    if (this.stopped) return;
    if (!isReady) {
      this.timer = setTimeout(this.run, 1000);
      return;
    }
    if (process.getuid?.() === 0) fs.mkdirSync(SshServer.ROOT_DIRECTORY, { recursive: true, mode: 0o755 });
    const child = spawn(SshServer.program(), this.args(), { stdio: ['ignore', 'inherit', 'inherit'] });
    this.child = child;
    child.once('error', (error) => this.log(`sshd didn't start: ${error.message}`));
    child.once('exit', (code, signal) => {
      this.child = undefined;
      this.pidFile.remove();
      if (this.stopped) return;
      this.log(`sshd exited (${signal ?? code}), so it restarts in a second`);
      this.timer = setTimeout(this.run, 1000);
    });
  };

  // Whether no other program has the server's port, which the log says once when one does. sshd
  // would start all the same when that program has the port on IPv4 alone, or on IPv6, and
  // listen on the other.
  private async isPortFree() {
    const isFree = await SshServer.canListenOn(ServerSettings.SSH_PORT);
    if (!isFree && !this.isPortTaken) this.log(`another program listens on port ${ServerSettings.SSH_PORT}, so sshd starts once that has stopped`);
    this.isPortTaken = !isFree;
    return isFree;
  }

  // OpenSSH's server here, by its path.
  private static program() {
    return SshServer.PROGRAMS.find((program) => fs.existsSync(program)) ?? SshServer.PROGRAMS[0];
  }

  // What sshd is started with: its config, and what differs from one host to the next, which
  // the config leaves out: its port, its keys and its PID file, which are in the host server's
  // data, and the one command it runs, by its path.
  private args() {
    const authorizedKeys = this.keys.authorizedKeysFile().replaceAll('%', '%%');
    return [
      '-D',
      '-e',
      '-f',
      ServerSettings.SSHD_CONFIG,
      '-p',
      String(ServerSettings.SSH_PORT),
      '-h',
      this.keys.hostKeyFile(),
      '-o',
      `AuthorizedKeysFile="${authorizedKeys}"`,
      '-o',
      `PidFile="${this.pidFile.path()}"`,
      '-o',
      `ForceCommand=${ServerSettings.CONNECT}`,
    ];
  }
}
