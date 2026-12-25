// The container's own SSH server (see CLAUDE.md, beside src/, and sshd_config beside it),
// through which the app reaches the host server from another machine, with a key of the
// app's own that runs host-server connect and nothing else. It runs as claude, as the
// host server does, so no one can log in as anyone else, and nothing on the host's own
// system changes for it. It starts only once a key has been authorized (see SshKeys), so
// until then the container accepts no SSH connections.
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import { SshKeys } from '../sshKeys.ts';

export class Ssh {
  // The port the server listens on in the container, which setup publishes on the host.
  static readonly PORT = 2222;

  // The server's config, in the image.
  private static readonly SSHD_CONFIG = '/etc/floqix/sshd_config';

  // How long acceptsConnections waits for the server, in ms.
  private static readonly START_MS = 20_000;

  private readonly hostKey: string;
  private readonly log: (message: string) => void;
  private child: ChildProcess | undefined;
  private timer: NodeJS.Timeout | undefined;
  private stopped = false;

  // Runs the server for as long as the host server runs, once its host key is there (see
  // SshKeys.authorize), restarting it a second after it ends, as when it crashes. What it says
  // goes to the container's output, as docker logs shows it. Gives undefined where there's
  // no SSH server to run, as when the tests run the host server outside the container.
  static start(dataDir: string, log: (message: string) => void) {
    return fs.existsSync(Ssh.SSHD_CONFIG) ? new Ssh(dataDir, log) : undefined;
  }

  private constructor(dataDir: string, log: (message: string) => void) {
    this.hostKey = SshKeys.hostKeyFile(dataDir);
    this.log = log;
    this.run();
  }

  // Stops the server, as the host server stops, and doesn't restart it.
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.child?.kill();
  }

  // Starts sshd once the server's host key is there, looking again each second until it
  // is.
  private readonly run = () => {
    if (this.stopped) return;
    if (!fs.existsSync(this.hostKey)) {
      this.timer = setTimeout(this.run, 1000);
      return;
    }
    const child = spawn('/usr/sbin/sshd', ['-D', '-e', '-f', Ssh.SSHD_CONFIG], { stdio: ['ignore', 'inherit', 'inherit'] });
    this.child = child;
    child.once('error', (error) => this.log(`sshd didn't start: ${error.message}`));
    child.once('exit', (code, signal) => {
      this.child = undefined;
      if (this.stopped) return;
      this.log(`sshd exited (${signal ?? code}), so it restarts in a second`);
      this.timer = setTimeout(this.run, 1000);
    });
  };

  // Resolves with whether the server accepts connections here within 20 seconds, as it
  // does once it has started.
  static async acceptsConnections() {
    const until = Date.now() + Ssh.START_MS;
    while (Date.now() < until) {
      if (await Ssh.answers()) return true;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return false;
  }

  // Whether the server answers on its port now.
  private static answers() {
    return new Promise<boolean>((resolve) => {
      const socket = net.connect({ host: '127.0.0.1', port: Ssh.PORT });
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => resolve(false));
    });
  }
}
