// The keys of the host server's own SSH server (see Ssh): its own host key, and the apps' keys it
// authorizes, each for host-server connect alone. They're kept in an ssh folder in the host
// server's data (in the container, the floqix-server volume), so they stay when the container
// is recreated, or the server updated.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export class SshKeys {
  // An app's public key, as setup is given it: a key's type, the key, and a word for a
  // comment, or none. Nothing else, so it can't bring options of its own into
  // authorized_keys, nor a second line.
  private static readonly APP_KEY = /^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa) [A-Za-z0-9+/]+={0,3}( [A-Za-z0-9._@-]+)?$/;

  // text as an app's public key, its spaces made single, or null when it isn't one.
  static appKey(text: string | undefined): string | null {
    const key = text?.trim().replace(/\s+/g, ' ');
    return key && SshKeys.APP_KEY.test(key) ? key : null;
  }

  // The line of authorized_keys that authorizes key for host-server connect alone, by the
  // command that runs it (connect, see ServerSettings.CONNECT): restrict turns off forwarding, terminals and ~/.ssh/rc, and the command takes the
  // place of any the app asks for, as sshd_config's ForceCommand does too.
  static authorizedLine(key: string, connect: string) {
    return `restrict,command="${connect.replaceAll('"', '\\"')}" ${key}`;
  }

  // The apps' keys the server authorizes, a line each, in dataDir's ssh folder.
  static authorizedKeysFile(dataDir: string) {
    return path.join(dataDir, 'ssh', 'authorized_keys');
  }

  // The server's host key, in dataDir's ssh folder.
  static hostKeyFile(dataDir: string) {
    return path.join(dataDir, 'ssh', 'host_ed25519_key');
  }

  // Authorizes key, an app's, on the server, to run connect alone, in dataDir's ssh folder, keeping those
  // authorized before, as each machine whose app adds this host has a key of its own, and
  // generates the server's host key the first time. Gives the server's public host key,
  // as "ssh-ed25519 AAAA…", for the app to trust.
  static authorize(dataDir: string, key: string, connect: string) {
    const folder = path.join(dataDir, 'ssh');
    SshKeys.makeKeysFolder(folder);
    const hostKey = SshKeys.hostKeyFile(dataDir);
    if (!fs.existsSync(hostKey)) SshKeys.generateHostKey(hostKey);
    SshKeys.addAuthorizedLine(SshKeys.authorizedKeysFile(dataDir), SshKeys.authorizedLine(key, connect));
    return SshKeys.publicKeyOf(hostKey);
  }

  // Makes folder, which keeps the server's keys, if it isn't there, and keeps it from the
  // host's other users, which mkdir doesn't do for a folder that's there already.
  private static makeKeysFolder(folder: string) {
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    fs.chmodSync(folder, 0o700);
  }

  // Generates the server's host key, at file, with ssh-keygen.
  private static generateHostKey(file: string) {
    const made = spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-host', '-f', file], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`ssh-keygen couldn't generate the SSH server's host key: ${made.error?.message ?? made.stderr.trim()}`);
  }

  // Adds line, which authorizes a key (see authorizedLine), to the authorized_keys file at
  // file, unless it's there already, keeping the lines before, and keeps the file from the
  // host's other users.
  private static addAuthorizedLine(file: string, line: string) {
    const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
    if (!lines.includes(line)) lines.push(line);
    fs.writeFileSync(file, lines.map((each) => `${each}\n`).join(''), { mode: 0o600 });
    fs.chmodSync(file, 0o600);
  }

  // The server's public host key, in dataDir's ssh folder, as "ssh-ed25519 AAAA…",
  // without its comment, once authorize has made it.
  static publicKey(dataDir: string) {
    return SshKeys.publicKeyOf(SshKeys.hostKeyFile(dataDir));
  }

  // The server's public host key, from the file ssh-keygen wrote beside its private one
  // (hostKey), as "ssh-ed25519 AAAA…", without its comment.
  private static publicKeyOf(hostKey: string) {
    const [type = '', base64 = ''] = fs.readFileSync(`${hostKey}.pub`, 'utf8').trim().split(/\s+/);
    return `${type} ${base64}`;
  }
}
