// Runs in the main process (see the top of main.ts): the system's ssh program, which the
// app reaches a host with, as host/CLAUDE.md (at the repository's root) plans.
//
// This is where the app depends on the system for it, as the user agreed: it runs the ssh
// that's installed, found on the PATH as git is (see worktrees.main.ts). Windows 10 and
// later come with OpenSSH's client (C:\Windows\System32\OpenSSH\ssh.exe), macOS has always
// had it, and most Linux systems have it, in openssh-client. Where there's none, it fails
// to start with ENOENT, which the check says (see HostCheck). Every system's ssh is
// OpenSSH, so it takes the same options everywhere and prints the same errors.
import { spawn } from 'node:child_process';

export class Ssh {
  // How long ssh waits for the host to answer before it gives up, in seconds.
  private static readonly CONNECT_TIMEOUT_S = 10;

  // Runs command on the host at address, with the user's own SSH login and their ssh
  // settings (~/.ssh/config), without a terminal (-T). It never asks anything (BatchMode):
  // a host whose key this computer doesn't know yet, or a login that needs a password,
  // fails at once, as no one could answer. windowsHide stops Windows from opening a
  // console window for it. address must be one HostCheck.isAddress takes, as one starting
  // with a dash would be read as an option.
  static run(address: string, command: string[]) {
    return spawn('ssh', ['-T', '-o', 'BatchMode=yes', '-o', `ConnectTimeout=${Ssh.CONNECT_TIMEOUT_S}`, address, ...command], {
      windowsHide: true,
    });
  }
}
