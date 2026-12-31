// The keys of the host server's own SSH server (see SshServer): its own host key, and the apps'
// keys it authorizes, each for host-server connect alone. They're kept in an ssh folder in the
// host server's data (in the container, the floqix-server volume), so they stay when the
// container is recreated, or the server updated.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export class SshKeys {
  private readonly folder: string;

  // Those in the ssh folder of dataDir, the host server's data.
  constructor(dataDir: string) {
    this.folder = path.join(dataDir, 'ssh');
  }

  // The line of authorized_keys that authorizes key for host-server connect alone, by the
  // command that runs it (connect, see ServerSettings.CONNECT): restrict turns off forwarding,
  // terminals and ~/.ssh/rc, and the command takes the place of any the app asks for, as
  // sshd_config's ForceCommand does too.
  static authorizedLine(key: string, connect: string) {
    return `restrict,command="${connect.replaceAll('"', '\\"')}" ${key}`;
  }

  // The apps' keys the server authorizes, a line each.
  authorizedKeysFile() {
    return path.join(this.folder, 'authorized_keys');
  }

  // The server's host key.
  hostKeyFile() {
    return path.join(this.folder, 'host_ed25519_key');
  }

  // Authorizes key, an app's, on the server, to run connect alone, keeping those authorized
  // before, as each machine whose app adds this host has a key of its own, and generates the
  // server's host key the first time. Gives the server's public host key, for the app to trust.
  authorize(key: string, connect: string) {
    this.makeFolder();
    if (!fs.existsSync(this.hostKeyFile())) this.generateHostKey();
    this.addAuthorizedLine(SshKeys.authorizedLine(key, connect));
    return this.publicHostKey();
  }

  // The server's public host key, once authorize has generated it, from the file that ssh-keygen
  // wrote beside its private one, as "ssh-ed25519 AAAA…", without its comment.
  publicHostKey() {
    const [type = '', base64 = ''] = fs.readFileSync(`${this.hostKeyFile()}.pub`, 'utf8').trim().split(/\s+/);
    return `${type} ${base64}`;
  }

  // Makes the folder that keeps the server's keys, if it isn't there, and keeps it from the
  // host's other users, which mkdir doesn't do for a folder that's there already.
  private makeFolder() {
    fs.mkdirSync(this.folder, { recursive: true, mode: 0o700 });
    fs.chmodSync(this.folder, 0o700);
  }

  // Generates the server's host key, with ssh-keygen.
  private generateHostKey() {
    const made = spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-host', '-f', this.hostKeyFile()], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`ssh-keygen couldn't generate the SSH server's host key: ${made.error?.message ?? made.stderr.trim()}`);
  }

  // Adds line, which authorizes a key (see authorizedLine), to the authorized_keys file, unless
  // it's there already, keeping the lines before, and keeps the file from the host's other users.
  private addAuthorizedLine(line: string) {
    const file = this.authorizedKeysFile();
    const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
    if (!lines.includes(line)) lines.push(line);
    fs.writeFileSync(file, lines.map((each) => `${each}\n`).join(''), { mode: 0o600 });
    fs.chmodSync(file, 0o600);
  }
}
