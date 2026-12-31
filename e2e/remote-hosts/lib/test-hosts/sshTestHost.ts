import { SshHostServer } from './host-servers/sshHostServer.ts';
import { HostDisk } from './hostDisk.ts';
import { TestHost } from './test-host/testHost.ts';

// One that the app sets up as an SSH host, where Claude runs directly, as dev.
export class SshTestHost extends TestHost {
  readonly kind = 'SSH host';
  readonly server = new SshHostServer(this);
  protected readonly image: string = 'test-host';

  // It goes in dev's home folder.
  serverDisk(size: string) {
    return HostDisk.mount(this, '/home/dev', size);
  }
}
