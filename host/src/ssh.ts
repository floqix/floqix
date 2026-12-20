// The container's own SSH server (see CLAUDE.md, beside src/, and sshd_config beside it),
// through which the app reaches the host server from another computer, with a key of the
// app's own that runs host-server connect and nothing else. It runs as claude, as the
// host server does, so it can sign in no one else, and nothing on the host's own system
// changes for it. Its key and the app keys it lets in are kept in an ssh folder in the
// host server's data (the floqix-server volume), so they stay when the container is made
// again. It starts only once a key has been let in (authorize, which host-server setup
// runs), so a container nothing has been let in to takes no SSH connections.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

// The port the server listens on in the container, which setup publishes on the host.
export const SSH_PORT = 2222;

// The server's config, in the image.
export const SSHD_CONFIG = '/etc/floqix/sshd_config';

// The one command an app's key may run.
const CONNECT = '/usr/local/bin/host-server connect';

// An app's public key, as setup is given it: a key's type, the key, and a word for a
// comment, or none. Nothing else, so it can't bring options of its own into
// authorized_keys, nor a second line.
const APP_KEY = /^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa) [A-Za-z0-9+/]+={0,3}( [A-Za-z0-9._@-]+)?$/;

// text as an app's public key, its spaces made single, or null when it isn't one.
export function appKey(text: string | undefined): string | null {
  const key = text?.trim().replace(/\s+/g, ' ');
  return key && APP_KEY.test(key) ? key : null;
}

// The line of authorized_keys that lets key in to host-server connect alone: restrict
// turns off forwarding, terminals and ~/.ssh/rc, and the command takes the place of any
// the app asks for, as sshd_config's ForceCommand does too.
export function authorizedLine(key: string) {
  return `restrict,command="${CONNECT}" ${key}`;
}

// The server's own key, in dataDir's ssh folder, as sshd_config names it.
export function hostKeyFile(dataDir: string) {
  return path.join(dataDir, 'ssh', 'host_ed25519_key');
}

// Lets key, an app's, in to the server in dataDir's ssh folder, keeping those let in
// before, as each computer whose app adds this host has a key of its own, and makes the
// server's own key the first time, with ssh-keygen. Gives the server's public key, as
// "ssh-ed25519 AAAA…", for the app to trust.
export function authorize(dataDir: string, key: string) {
  const dir = path.join(dataDir, 'ssh');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  fs.chmodSync(dir, 0o700);
  const hostKey = hostKeyFile(dataDir);
  if (!fs.existsSync(hostKey)) {
    const made = spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-host', '-f', hostKey], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`ssh-keygen couldn't make the SSH server's key: ${made.error?.message ?? made.stderr.trim()}`);
  }
  const authorized = path.join(dir, 'authorized_keys');
  const lines = fs.existsSync(authorized) ? fs.readFileSync(authorized, 'utf8').split('\n').filter(Boolean) : [];
  if (!lines.includes(authorizedLine(key))) lines.push(authorizedLine(key));
  fs.writeFileSync(authorized, lines.map((line) => `${line}\n`).join(''), { mode: 0o600 });
  fs.chmodSync(authorized, 0o600);
  const [type = '', base64 = ''] = fs.readFileSync(`${hostKey}.pub`, 'utf8').trim().split(/\s+/);
  return `${type} ${base64}`;
}

// Runs the server for as long as the host server runs, once its key is there (see
// authorize), starting it again a second after it ends, as when it crashes. What it says
// goes to the container's output, as docker logs shows it. Gives a function that stops
// it.
export function supervise(dataDir: string, log: (message: string) => void) {
  const hostKey = hostKeyFile(dataDir);
  let child: ChildProcess | undefined;
  let timer: NodeJS.Timeout | undefined;
  let stopped = false;
  const start = () => {
    if (stopped) return;
    if (!fs.existsSync(hostKey)) {
      timer = setTimeout(start, 1000);
      return;
    }
    child = spawn('/usr/sbin/sshd', ['-D', '-e', '-f', SSHD_CONFIG], { stdio: ['ignore', 'inherit', 'inherit'] });
    child.once('error', (error) => log(`sshd didn't start: ${error.message}`));
    child.once('exit', (code, signal) => {
      child = undefined;
      if (stopped) return;
      log(`sshd ended (${signal ?? code}), so it starts again in a second`);
      timer = setTimeout(start, 1000);
    });
  };
  start();
  return () => {
    stopped = true;
    clearTimeout(timer);
    child?.kill();
  };
}

// Resolves with whether something takes connections on port, here, within ms, as the
// server does once it has started.
export async function listening(port: number, ms: number) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const answered = await new Promise<boolean>((resolve) => {
      const socket = net.connect({ host: '127.0.0.1', port });
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => resolve(false));
    });
    if (answered) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}
