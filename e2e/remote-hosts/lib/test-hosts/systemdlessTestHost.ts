import { SshTestHost } from './sshTestHost.ts';

// An SSH host that doesn't run systemd, as one with Alpine Linux doesn't: its own SSH server is
// its first process.
export class SystemdlessTestHost extends SshTestHost {
  protected override readonly program = ['sh', '-c', 'mkdir -p /run/sshd && exec /usr/sbin/sshd -D'];

  protected override async untilBooted() {
    await this.untilListening(22);
  }
}
