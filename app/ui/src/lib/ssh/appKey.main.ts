// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's own SSH key, which the command
// that sets a remote host up authorizes on the app's own SSH server there alone, in the
// container (see ContainerCommand) or on an SSH host (see SshHostCommand). It's in an ssh
// folder in the app's data folder, beside the host keys the app trusts (see KnownHosts),
// readable by the user alone, as ssh-keygen generates the key, so the app never reads or
// changes the user's own ~/.ssh.
// The private key never leaves the local machine: only the public key goes into the
// command.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export class AppKey {
  // The key's file, in the app's ssh folder, and the comment on its public key, which
  // names it in a host's authorized_keys.
  private static readonly KEY_FILE = 'floqix_ed25519';
  private static readonly COMMENT = 'floqix-app';

  // The key being generated, so two asking at once share one.
  private static generating: Promise<string> | undefined;

  // The app's ssh folder, in its data folder (folder).
  static folderIn(folder: string) {
    return path.join(folder, 'ssh');
  }

  // The private key's file, for ssh's -i.
  static keyFile(folder: string) {
    return path.join(AppKey.folderIn(folder), AppKey.KEY_FILE);
  }

  // The app's public key, as a line of authorized_keys takes it ("ssh-ed25519 AAAA…
  // floqix-app"), generating the key first, with the system's ssh-keygen, the first time
  // it's asked for. It rejects when ssh-keygen can't generate it, as when it isn't
  // installed.
  static publicKey(folder: string): Promise<string> {
    AppKey.generating ??= AppKey.generate(folder).finally(() => {
      AppKey.generating = undefined;
    });
    return AppKey.generating;
  }

  private static async generate(folder: string) {
    const key = AppKey.keyFile(folder);
    const pub = `${key}.pub`;
    if (!fs.existsSync(key) || !fs.existsSync(pub)) {
      await fs.promises.mkdir(AppKey.folderIn(folder), { recursive: true, mode: 0o700 });
      await fs.promises.rm(key, { force: true });
      await fs.promises.rm(pub, { force: true });
      await AppKey.keygen(['-q', '-t', 'ed25519', '-N', '', '-C', AppKey.COMMENT, '-f', key]);
    }
    return (await fs.promises.readFile(pub, 'utf8')).trim();
  }

  // Runs the system's ssh-keygen, which comes with its ssh (see Ssh), with args.
  private static keygen(args: string[]) {
    return new Promise<void>((resolve, reject) => {
      const child = spawn('ssh-keygen', args, { windowsHide: true });
      let said = '';
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (chunk: string) => {
        said += chunk;
      });
      child.once('error', reject);
      child.once('close', (code) => (code === 0 ? resolve() : reject(new Error(said.trim() || `ssh-keygen exited with code ${code}.`))));
    });
  }
}
