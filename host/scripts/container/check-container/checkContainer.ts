// The container that the image's check (check.ts, in the folder above) starts from the image it
// built, with its volumes, each named after the run.
import assert from 'node:assert/strict';
import { Protocol } from '../../../src/protocol.ts';
import { Testing } from '../../../src/testing.ts';
import { CheckResources } from '../../checkResources.ts';
import { DockerCli } from '../../dockerCli.ts';
import { ContainerConnection } from './containerConnection.ts';

export class CheckContainer {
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

  // Starts it from the image, with its volumes, and waits for the host server.
  async start() {
    const mounts = this.volumes.flatMap(([volume, at]) => ['-v', `${volume}:${at}`]);
    DockerCli.run(['run', '-d', '--name', this.name, '--label', CheckResources.labelOf(this.name), ...mounts, this.name]);
    await Testing.waitFor(() => DockerCli.run(['logs', this.name]).includes('listening at /tmp/host-server.sock'), 30000);
  }

  // A connection to the host server in it (see ContainerConnection), which has said hello,
  // as the app does first.
  async connect() {
    const app = new ContainerConnection(this.name);
    assert.deepEqual(await app.request('hello', { protocol: Protocol.VERSION }), { protocol: Protocol.VERSION, version: '' });
    return app;
  }
}
