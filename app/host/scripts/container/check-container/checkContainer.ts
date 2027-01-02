// The container that the image's check (check.ts, in the folder above) starts from the image it
// built, with its volumes, each named after the run.
import assert from 'node:assert/strict';
import { Protocol } from '../../../src/protocol/protocol.ts';
import { Wait } from '../../../src/test-helpers/wait.ts';
import { CheckResources } from '../../lib/checkResources.ts';
import { DockerCli } from '../../lib/dockerCli.ts';
import { ContainerConnection } from './containerConnection.ts';

export class CheckContainer {
  // Where its host server finds a newer version of itself (see offerUpdate).
  private static readonly NEWER_ARCHIVE = '/tmp/newer.tar.gz';

  // The run's name, which its image and its container both have.
  private readonly name: string;
  // Its volumes, and where each goes in it.
  private readonly volumes: [string, string][];

  // The container of the run named name.
  constructor(name: string) {
    this.name = name;
    this.volumes = [
      [`${name}-home`, '/home/claude'],
      [`${name}-claude`, '/home/claude/.claude'],
      [`${name}-workspace`, '/workspace'],
      [`${name}-server`, '/var/lib/host-server'],
    ];
  }

  // Creates its volumes, which stay when it's recreated.
  createVolumes() {
    for (const [volume] of this.volumes) DockerCli.run(['volume', 'create', '--label', CheckResources.labelOf(this.name), volume]);
  }

  // Starts it from the image, with its volumes, for Docker to start again whenever its main
  // program exits, as setup does, and waits for the host server.
  async start() {
    const mounts = this.volumes.flatMap(([volume, at]) => ['-v', `${volume}:${at}`]);
    const environment = ['-e', `HOST_SERVER_ARCHIVE=file://${CheckContainer.NEWER_ARCHIVE}`];
    DockerCli.run(['run', '-d', '--name', this.name, '--label', CheckResources.labelOf(this.name), '--restart', 'unless-stopped', ...environment, ...mounts, this.name]);
    await this.serverStarted(1);
  }

  // Waits until its host server has started times times since the container was created.
  async serverStarted(times: number) {
    await Wait.until(() => DockerCli.run(['logs', this.name]).split('listening at /tmp/host-server.sock').length > times, 30000);
  }

  // Its ID, which it keeps for as long as it isn't recreated.
  id() {
    return DockerCli.run(['inspect', '-f', '{{.Id}}', this.name]).trim();
  }

  // Has its host server find archive as its latest version.
  offerUpdate(archive: Buffer) {
    DockerCli.writeFile(this.name, CheckContainer.NEWER_ARCHIVE, archive);
  }

  // A connection to the host server in it (see ContainerConnection), which has said hello,
  // as the app does first, and been told version, of which the image's own server has none.
  async connect(version = '') {
    const app = new ContainerConnection(this.name);
    assert.deepEqual(await app.request('hello', { protocol: Protocol.VERSION }), { protocol: Protocol.VERSION, version, keepsCopies: true, loadsCopies: true, updatesItself: true });
    return app;
  }
}
