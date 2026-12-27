// The PID file of the host server's own SSH server (see Ssh), in the ssh folder of the host
// server's data. sshd writes it once it listens on its port, so while it's there, what answers
// on that port is this server, and not another program that has taken the port.
import fs from 'node:fs';
import path from 'node:path';

export class SshPidFile {
  // Its path, in dataDir's ssh folder.
  static path(dataDir: string) {
    return path.join(dataDir, 'ssh', 'sshd.pid');
  }

  static exists(dataDir: string) {
    return fs.existsSync(SshPidFile.path(dataDir));
  }

  // Removes it, if it's there, as sshd does itself when it's told to stop, but not when it's
  // killed.
  static remove(dataDir: string) {
    fs.rmSync(SshPidFile.path(dataDir), { force: true });
  }
}
