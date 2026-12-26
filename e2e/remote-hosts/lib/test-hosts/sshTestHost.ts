import { SshHostServer } from './host-servers/sshHostServer.ts';
import { TestHost } from './testHost.ts';

// One that the app sets up as an SSH host, where Claude runs directly, as dev.
export class SshTestHost extends TestHost {
  readonly kind = 'SSH host';
  readonly server = new SshHostServer(this);
  protected readonly image: string = 'test-host';
}
