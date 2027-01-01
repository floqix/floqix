// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's container on the local machine, which Docker runs.
import { ContainerImage } from '../../containerImage.ts';
import { ContainerStates } from '../container-state/containerStates.main.ts';
import { LocalContainer } from '../localContainer.main.ts';
import type { PullLine } from '../PullLine.main.ts';
import { Docker } from './docker.main.ts';
import { DockerImage } from './dockerImage.main.ts';

export class RealLocalContainer extends LocalContainer {
  // The container's volumes, after its name, and where each goes in it, as the host's
  // setup creates them (see AppContainer.VOLUMES in
  // app/host/src/host/container/appContainer.ts), so a container the app started
  // and one a command did keep the same things.
  private static readonly VOLUMES = [
    ['home', '/home/claude'],
    ['claude', '/home/claude/.claude'],
    ['workspace', '/workspace'],
    ['server', '/var/lib/host-server'],
  ] as const;

  private readonly name: string;

  // The app's container, which is named floqix unless it's given another name, as a check of
  // all this on a machine that has the app's container needs.
  constructor(name = 'floqix') {
    super();
    this.name = name;
  }

  // As ssh does on a remote host (see SshClient.connect and app/host/CLAUDE.md): docker exec
  // -i floqix host-server connect.
  connect() {
    return Docker.exec(this.name, ['host-server', 'connect']);
  }

  protected async find(signal: AbortSignal) {
    const status = await Docker.statusOf(this.name, signal);
    if (status === undefined) return ContainerStates.MISSING;
    return status === 'running' || status === 'restarting' ? ContainerStates.RUNNING : ContainerStates.STOPPED;
  }

  protected downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal) {
    return new DockerImage(ContainerImage.NAME, ContainerImage.TAG).download(onLine, signal);
  }

  protected async create(signal: AbortSignal) {
    await Docker.create(ContainerImage.NAME, this.settings(), signal);
  }

  protected async remove(signal: AbortSignal) {
    await Docker.remove(this.name, signal);
  }

  protected async start(signal: AbortSignal) {
    await Docker.start(this.name, signal);
  }

  // What Docker creates the container with, as options of docker run, which the tests read:
  // the container as the host's setup creates it (see AppContainer.settings), but with no port
  // of the local machine's, as the app reaches it with docker, so nothing else on the network
  // does.
  settings() {
    return [
      '--name',
      this.name,
      '--restart',
      'unless-stopped',
      ...RealLocalContainer.VOLUMES.flatMap(([suffix, at]) => ['-v', `${this.name}-${suffix}:${at}`]),
      '--log-driver',
      'json-file',
      '--log-opt',
      'max-size=10m',
      '--log-opt',
      'max-file=3',
    ];
  }
}
