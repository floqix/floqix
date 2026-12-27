// The host server's own SSH server (see CLAUDE.md, beside src/, and sshd_config beside it),
// in the container and on an SSH host alike, through which the app reaches the host server
// from another machine, with a key of the app's own that runs host-server connect and
// nothing else. It runs as the user the host server does, so no one can log in as anyone
// else, and the host's own SSH server, if it has one, has no part in it. It starts only once
// a key has been authorized (see SshKeys), so until then it accepts no connections, and only
// while no other program has its port, as one can that took it first when the host booted.
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import { PortCheck } from '../portCheck.ts';
import { SshKeys } from '../sshKeys.ts';
import { SshPidFile } from '../sshPidFile.ts';
import { ServerSettings } from '../server-settings/serverSettings.ts';

export class Ssh {
  // Where a system has OpenSSH's server: sshd runs only when it's started by its path.
  private static readonly PROGRAMS = ['/usr/sbin/sshd', '/usr/bin/sshd'];

  // The directory that Debian's sshd needs when it runs as root, which only the host's own
  // SSH server's service creates.
  private static readonly ROOT_DIRECTORY = '/run/sshd';

  // How long acceptsConnections waits for the server, in ms.
  private static readonly START_MS = 20_000;

  private readonly dataDir: string;
  private readonly log: (message: string) => void;
  private child: ChildProcess | undefined;
  private timer: NodeJS.Timeout | undefined;
  private stopped = false;
  // Whether another program had its port when it last looked.
  private isPortTaken = false;

  // Runs the server for as long as the host server runs, once its host key is there (see
  // SshKeys.authorize), restarting it a second after it ends, as when it crashes. What it says
  // goes to the host server's output, as docker logs or journalctl shows it. Gives undefined
  // where there's no SSH server to run, as when the tests run the host server.
  static start(dataDir: string, log: (message: string) => void) {
    return fs.existsSync(ServerSettings.SSHD_CONFIG) ? new Ssh(dataDir, log) : undefined;
  }

  private constructor(dataDir: string, log: (message: string) => void) {
    this.dataDir = dataDir;
    this.log = log;
    // One that a host that lost power has left would say that the server listens already.
    SshPidFile.remove(dataDir);
    void this.run();
  }

  // Stops the server, as the host server stops, and doesn't restart it.
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.child?.kill();
    SshPidFile.remove(this.dataDir);
  }

  // Starts sshd once the server's host key is there and its port is free, looking again each
  // second until they are.
  private readonly run = async () => {
    const isReady = fs.existsSync(SshKeys.hostKeyFile(this.dataDir)) && (await this.isPortFree());
    if (this.stopped) return;
    if (!isReady) {
      this.timer = setTimeout(this.run, 1000);
      return;
    }
    if (process.getuid?.() === 0) fs.mkdirSync(Ssh.ROOT_DIRECTORY, { recursive: true, mode: 0o755 });
    const child = spawn(Ssh.program(), Ssh.args(this.dataDir), { stdio: ['ignore', 'inherit', 'inherit'] });
    this.child = child;
    child.once('error', (error) => this.log(`sshd didn't start: ${error.message}`));
    child.once('exit', (code, signal) => {
      this.child = undefined;
      SshPidFile.remove(this.dataDir);
      if (this.stopped) return;
      this.log(`sshd exited (${signal ?? code}), so it restarts in a second`);
      this.timer = setTimeout(this.run, 1000);
    });
  };

  // Whether no other program has the server's port, which the log says once when one does. sshd
  // would start all the same when that program has the port on IPv4 alone, or on IPv6, and
  // listen on the other.
  private async isPortFree() {
    const isFree = await PortCheck.isFree(ServerSettings.SSH_PORT);
    if (!isFree && !this.isPortTaken) this.log(`another program listens on port ${ServerSettings.SSH_PORT}, so sshd starts once that has stopped`);
    this.isPortTaken = !isFree;
    return isFree;
  }

  // OpenSSH's server here, by its path.
  private static program() {
    return Ssh.PROGRAMS.find((program) => fs.existsSync(program)) ?? Ssh.PROGRAMS[0];
  }

  // What sshd is started with: its config, and what differs from one host to the next, which
  // the config leaves out: its port, its keys and its PID file, which are in dataDir, and the
  // one command it runs, by its path.
  private static args(dataDir: string) {
    const authorizedKeys = SshKeys.authorizedKeysFile(dataDir).replaceAll('%', '%%');
    return [
      '-D',
      '-e',
      '-f',
      ServerSettings.SSHD_CONFIG,
      '-p',
      String(ServerSettings.SSH_PORT),
      '-h',
      SshKeys.hostKeyFile(dataDir),
      '-o',
      `AuthorizedKeysFile="${authorizedKeys}"`,
      '-o',
      `PidFile="${SshPidFile.path(dataDir)}"`,
      '-o',
      `ForceCommand=${ServerSettings.CONNECT}`,
    ];
  }

  // Resolves with whether the server of the host server whose data is in dataDir accepts
  // connections within 20 seconds, as it does once it has started.
  static async acceptsConnections(dataDir: string) {
    const until = Date.now() + Ssh.START_MS;
    while (Date.now() < until) {
      if (SshPidFile.exists(dataDir)) return true;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return false;
  }
}
