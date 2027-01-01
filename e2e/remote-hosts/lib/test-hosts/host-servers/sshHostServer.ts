import { InstalledHostServer } from './installedHostServer.ts';

// The host server on an SSH host: a systemd service of the user dev's.
export class SshHostServer extends InstalledHostServer {
  protected readonly files = '~/.floqix/server';
  protected readonly data = '~/.floqix/data';

  run(script: string) {
    return this.host.user(script);
  }

  async kill() {
    await this.run('systemctl --user kill --kill-whom=main --signal=KILL floqix');
  }

  // As site/host.sh says how to undo what it does.
  async remove() {
    await this.run('systemctl --user disable --now floqix && rm -rf ~/.floqix ~/.config/systemd/user/floqix.service && sudo userdel --force floqix');
  }

  async upgrade() {
    await this.run(`${InstalledHostServer.newer('~/.floqix/server/src/protocol/protocol.ts')} && systemctl --user restart floqix`);
  }

  async giveFreePorts(first: number, count: number) {
    await this.host.root(InstalledHostServer.freePorts(first, count));
  }
}
