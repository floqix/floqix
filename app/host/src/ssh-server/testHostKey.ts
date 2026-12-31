// For the tests of pairing: a host key for the SSH server of a host server whose data is a
// folder of the test's own, where authorizing an app's key would have generated one with
// ssh-keygen (see SshServer.authorize). It's the public key alone, so no SSH server can run
// with it.
import fs from 'node:fs';
import path from 'node:path';
import { SshKeys } from './sshKeys.ts';

export class TestHostKey {
  // The key, as SshServer.hostKey gives it.
  static readonly TEXT = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHostKeyOfTheContainersOwnSshServerForTests';

  // Writes it to dataDir, the host server's data, as ssh-keygen does.
  static writeTo(dataDir: string) {
    const file = `${new SshKeys(dataDir).hostKeyFile()}.pub`;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${TestHostKey.TEXT} floqix-host\n`);
  }
}
