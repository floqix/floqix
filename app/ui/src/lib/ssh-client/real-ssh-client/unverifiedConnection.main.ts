// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an SSH connection to a server that the app has no host key for yet, so it can't tell
// that it reached the right one (see SshClient.connectUnverified). It trusts the host key it's
// shown, which it keeps in a known_hosts file of its own, so that whoever asked for the
// connection can check that key (hostKey) before the app trusts it from then on (see
// SshClient.trust). It has to be closed (close), which ends ssh and removes that file.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import { AppKey } from './appKey.main.ts';
import { KnownHosts } from './knownHosts.main.ts';
import { SshArguments } from './sshArguments.main.ts';

export class UnverifiedConnection {
  // ssh, started, joined to what the app's key is authorized to run there.
  readonly command: ConnectCommand;
  // Where ssh writes the host key it's shown.
  private readonly knownHosts: string;
  // Everything ssh has said on stderr, once it has ended.
  private readonly said: Promise<string>;

  private constructor(child: ChildProcessWithoutNullStreams, knownHosts: string) {
    this.command = child;
    this.knownHosts = knownHosts;
    this.said = UnverifiedConnection.saidBy(child);
  }

  // Logs in as user at an address, with the app's files in its data folder (folder), and
  // resolves once ssh has started, or rejects with what kept it from starting.
  static async open(folder: string, user: string, at: { host: string; port: number }) {
    const knownHosts = path.join(AppKey.folderIn(folder), `known_hosts.pairing-${crypto.randomUUID()}`);
    // windowsHide stops Windows from opening a console window for it.
    const child = spawn('ssh', SshArguments.trustingFirst(folder, knownHosts, user, at), { windowsHide: true });
    const connection = new UnverifiedConnection(child, knownHosts);
    await once(child, 'spawn');
    return connection;
  }

  // The host key ssh was shown, as "ssh-ed25519 AAAA…", which it writes down before it logs
  // in, or null when it wasn't shown one, or it can't be read.
  hostKey() {
    try {
      return KnownHosts.keyIn(fs.readFileSync(this.knownHosts, 'utf8'));
    } catch {
      return null;
    }
  }

  // Everything ssh said of how it went, once it has ended, which says why it couldn't log in
  // (see SshClient.refusedKey).
  whatItSaid() {
    return this.said;
  }

  // Ends ssh, if it hasn't ended, and forgets the host key it was shown.
  async close() {
    this.command.kill();
    await fs.promises.rm(this.knownHosts, { force: true });
  }

  // What child has said on stderr, once it has ended, and all of it has come.
  private static async saidBy(child: ChildProcessWithoutNullStreams) {
    let said = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      said += chunk;
    });
    const ended = Promise.withResolvers<void>();
    child.once('close', () => ended.resolve());
    await ended.promise;
    return said;
  }
}
