import { Docker } from '../docker.ts';
import { ContainerHostServer } from './host-servers/containerHostServer.ts';
import { TestHost } from './testHost.ts';

// One with Docker, which the app runs its container on, where Claude runs.
export class ContainerTestHost extends TestHost {
  readonly kind = 'container';
  readonly server = new ContainerHostServer(this);
  protected readonly image: string = 'test-docker-host';

  // With the end of the container's own, where the host server's is.
  override async log() {
    const { printed } = await Docker.run('exec', this.name, 'docker', 'logs', '--tail', '50', 'floqix');
    return `${await super.log()}\nThe end of its container's:\n${printed}`;
  }
}
