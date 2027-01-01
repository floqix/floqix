import { InstalledHostServer } from './installedHostServer.ts';

// The host server in the app's container on a host, where it's the container's main program.
export class ContainerHostServer extends InstalledHostServer {
  // The ID of its process on the host, outside the container.
  private static readonly PID = "$(docker inspect --format '{{.State.Pid}}' floqix)";

  protected readonly files = '/opt/host-server';
  protected readonly data = '/var/lib/host-server';

  run(script: string) {
    return this.host.root(`docker exec floqix bash -c ${ContainerHostServer.quoted(script)}`);
  }

  // Not with docker kill, after which Docker leaves the container stopped, as it was asked to.
  async kill() {
    await this.host.root(`kill -KILL ${ContainerHostServer.PID}`);
  }

  async remove() {
    await this.host.root('docker rm --force floqix');
  }

  async upgrade() {
    await this.host.root(`docker exec --user root floqix ${InstalledHostServer.newer('/opt/host-server/src/protocol/protocol.ts')} && docker restart floqix`);
  }

  async giveFreePorts(first: number, count: number) {
    await this.host.root(`nsenter --net --target ${ContainerHostServer.PID} ${InstalledHostServer.freePorts(first, count)}`);
  }

  // text as one word for a shell.
  private static quoted(text: string) {
    return `'${text.replaceAll("'", "'\\''")}'`;
  }
}
