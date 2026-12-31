// The PID file of the host server's own SSH server (see SshServer), in the ssh folder of the host
// server's data. sshd writes it once it listens on its port, so while it's there, what answers
// on that port is this server, and not another program that has taken the port.
import fs from 'node:fs';
import path from 'node:path';

export class SshPidFile {
  private readonly file: string;

  // The one in the ssh folder of dataDir, the host server's data.
  constructor(dataDir: string) {
    this.file = path.join(dataDir, 'ssh', 'sshd.pid');
  }

  path() {
    return this.file;
  }

  exists() {
    return fs.existsSync(this.file);
  }

  // Removes it, if it's there, as sshd does itself when it's told to stop, but not when it's
  // killed.
  remove() {
    fs.rmSync(this.file, { force: true });
  }
}
