import { Docker } from '../docker.ts';
import { ContainerHostServer } from './host-servers/containerHostServer.ts';
import { HostDisk } from './hostDisk.ts';
import { TestHost } from './test-host/testHost.ts';

// One with Docker, which the app runs its container on, where Claude runs.
export class ContainerTestHost extends TestHost {
  readonly kind = 'container';
  readonly server = new ContainerHostServer(this);
  protected readonly image: string = 'test-docker-host';

  // It's in the container, whose files containerd keeps, and which the disk can't take the place
  // of while Docker runs.
  async serverDisk(size: string) {
    await this.root('systemctl stop docker.socket docker containerd');
    const disk = await HostDisk.mount(this, '/var/lib/containerd', size);
    await this.root('systemctl start containerd docker');
    return disk;
  }

  // With the end of the container's own, where the host server's is.
  override async log() {
    const { printed } = await Docker.run('exec', this.name, 'docker', 'logs', '--tail', '50', 'floqix');
    return `${await super.log()}\nThe end of its container's:\n${printed}`;
  }
}
