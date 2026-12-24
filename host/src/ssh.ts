// The container's own SSH server (see CLAUDE.md, beside src/, and sshd_config beside it),
// through which the app reaches the host server from another machine, with a key of the
// app's own that runs host-server connect and nothing else. It runs as claude, as the
// host server does, so no one can log in as anyone else, and nothing on the host's own
// system changes for it. Its host key and the app keys it authorizes are kept in an ssh
// folder in the host server's data (the floqix-server volume), so they stay when the
// container is recreated. It starts only once a key has been authorized (authorize, which
// host-server setup runs), so until then the container accepts no SSH connections.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

export class Ssh {
  // The port the server listens on in the container, which setup publishes on the host.
  static readonly PORT = 2222;

  // The server's config, in the image.
  private static readonly SSHD_CONFIG = '/etc/floqix/sshd_config';

  // How long acceptsConnections waits for the server, in ms.
  private static readonly START_MS = 20_000;

  // The one command an app's key may run.
  private static readonly CONNECT = '/usr/local/bin/host-server connect';

  // An app's public key, as setup is given it: a key's type, the key, and a word for a
  // comment, or none. Nothing else, so it can't bring options of its own into
  // authorized_keys, nor a second line.
  private static readonly APP_KEY = /^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa) [A-Za-z0-9+/]+={0,3}( [A-Za-z0-9._@-]+)?$/;

  private readonly hostKey: string;
  private readonly log: (message: string) => void;
  private child: ChildProcess | undefined;
  private timer: NodeJS.Timeout | undefined;
  private stopped = false;

  // Runs the server for as long as the host server runs, once its host key is there (see
  // authorize), restarting it a second after it ends, as when it crashes. What it says
  // goes to the container's output, as docker logs shows it. Gives undefined where there's
  // no SSH server to run, as when the tests run the host server outside the container.
  static start(dataDir: string, log: (message: string) => void) {
    return fs.existsSync(Ssh.SSHD_CONFIG) ? new Ssh(dataDir, log) : undefined;
  }

  private constructor(dataDir: string, log: (message: string) => void) {
    this.hostKey = Ssh.hostKeyFile(dataDir);
    this.log = log;
    this.run();
  }

  // text as an app's public key, its spaces made single, or null when it isn't one.
  static appKey(text: string | undefined): string | null {
    const key = text?.trim().replace(/\s+/g, ' ');
    return key && Ssh.APP_KEY.test(key) ? key : null;
  }

  // The line of authorized_keys that authorizes key for host-server connect alone:
  // restrict turns off forwarding, terminals and ~/.ssh/rc, and the command takes the
  // place of any the app asks for, as sshd_config's ForceCommand does too.
  static authorizedLine(key: string) {
    return `restrict,command="${Ssh.CONNECT}" ${key}`;
  }

  // The server's host key, in dataDir's ssh folder, as sshd_config names it.
  static hostKeyFile(dataDir: string) {
    return path.join(dataDir, 'ssh', 'host_ed25519_key');
  }

  // Authorizes key, an app's, on the server, in dataDir's ssh folder, keeping those
  // authorized before, as each machine whose app adds this host has a key of its own, and
  // generates the server's host key the first time. Gives the server's public host key,
  // as "ssh-ed25519 AAAA…", for the app to trust.
  static authorize(dataDir: string, key: string) {
    const folder = path.join(dataDir, 'ssh');
    Ssh.makeKeysFolder(folder);
    const hostKey = Ssh.hostKeyFile(dataDir);
    if (!fs.existsSync(hostKey)) Ssh.generateHostKey(hostKey);
    Ssh.addAuthorizedKey(path.join(folder, 'authorized_keys'), key);
    return Ssh.publicKeyOf(hostKey);
  }

  // Makes folder, which keeps the server's keys, if it isn't there, and keeps it from the
  // container's other users, which mkdir doesn't do for a folder that's there already.
  private static makeKeysFolder(folder: string) {
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    fs.chmodSync(folder, 0o700);
  }

  // Generates the server's host key, at file, with ssh-keygen.
  private static generateHostKey(file: string) {
    const made = spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-host', '-f', file], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`ssh-keygen couldn't generate the SSH server's host key: ${made.error?.message ?? made.stderr.trim()}`);
  }

  // Adds the line that authorizes key (see authorizedLine) to the authorized_keys file at
  // file, unless it's there already, keeping the lines before, and keeps the file from the
  // container's other users.
  private static addAuthorizedKey(file: string, key: string) {
    const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
    if (!lines.includes(Ssh.authorizedLine(key))) lines.push(Ssh.authorizedLine(key));
    fs.writeFileSync(file, lines.map((line) => `${line}\n`).join(''), { mode: 0o600 });
    fs.chmodSync(file, 0o600);
  }

  // The server's public host key, in dataDir's ssh folder, as "ssh-ed25519 AAAA…",
  // without its comment, once authorize has made it.
  static publicKey(dataDir: string) {
    return Ssh.publicKeyOf(Ssh.hostKeyFile(dataDir));
  }

  // The server's public host key, from the file ssh-keygen wrote beside its private one
  // (hostKey), as "ssh-ed25519 AAAA…", without its comment.
  private static publicKeyOf(hostKey: string) {
    const [type = '', base64 = ''] = fs.readFileSync(`${hostKey}.pub`, 'utf8').trim().split(/\s+/);
    return `${type} ${base64}`;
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
