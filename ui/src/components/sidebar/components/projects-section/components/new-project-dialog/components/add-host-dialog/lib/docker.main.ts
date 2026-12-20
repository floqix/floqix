// Runs in the main process (see the top of main.ts): the system's docker command, which the
// app reaches the app's container on this computer with, without SSH, as the user agreed.
//
// This is where the app depends on the system for it: it runs the docker that's
// installed, found on the PATH, which Docker Desktop puts there on Windows and macOS, and
// Docker Engine's packages on Linux. Where there's none, it fails to start with ENOENT,
// which the check says (see HostCheck). It's the same command on each, and prints the
// same errors, but for how it says Docker isn't running, which HostCheck reads in each
// system's words.
import { spawn } from 'node:child_process';

export class Docker {
  // Joins a connection to the host server in the app's container on this computer, as
  // ssh does on another (see Ssh.connect and host/CLAUDE.md): docker exec -i floqix
  // host-server connect. windowsHide stops Windows from opening a console window for it.
  static connect() {
    return spawn('docker', ['exec', '-i', 'floqix', 'host-server', 'connect'], { windowsHide: true });
  }
}
