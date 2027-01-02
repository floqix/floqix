// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's container on the local machine, which Docker runs.
import fs from 'node:fs';
import { MountedFolder } from '../../../../../host/src/host/container/mountedFolder.ts';
import { ContainerImage } from '../../containerImage.ts';
import type { ContainerState } from '../container-state/containerState.main.ts';
import { ContainerStates } from '../container-state/containerStates.main.ts';
import type { FoundContainer } from '../interfaces/FoundContainer.main.ts';
import type { PullLine } from '../interfaces/PullLine.main.ts';
import { LocalContainer } from '../localContainer.main.ts';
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

  // What starts a new container in place of the one before, until it's done. It goes on once the
  // run that asked for it has ended, as the container would be left stopped otherwise, so what
  // looks for the container waits for it.
  private static starting: Promise<unknown> = Promise.resolve();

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

  protected async find(signal: AbortSignal): Promise<FoundContainer> {
    await RealLocalContainer.starting;
    const container = await Docker.inspect(this.name, signal);
    if (!container) return { state: ContainerStates.MISSING };
    const { Status: status } = container.State;
    const mount = container.Mounts.find(({ Destination }) => Destination === MountedFolder.TARGET)?.Source;
    return { state: status === 'running' || status === 'restarting' ? ContainerStates.RUNNING : ContainerStates.STOPPED, mount };
  }

  // One that the app isn't allowed to look at may be there all the same, which is Docker's to
  // say.
  protected async hasFolder(path: string) {
    try {
      return (await fs.promises.stat(path)).isDirectory();
    } catch (error) {
      return !(error instanceof Error && 'code' in error && (error.code === 'ENOENT' || error.code === 'ENOTDIR'));
    }
  }

  protected downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal) {
    return new DockerImage(ContainerImage.NAME, ContainerImage.TAG).download(onLine, signal);
  }

  // In place of another, it's created under a name of Docker's choosing while that one still
  // runs, so a folder that Docker can't mount leaves it running.
  protected async create(signal: AbortSignal, mount?: string) {
    const { state } = await this.find(signal);
    const name = state === ContainerStates.MISSING ? ['--name', this.name] : [];
    const created = await Docker.create(ContainerImage.NAME, [...name, ...this.settings(mount)]);
    const starting = this.startInPlace(created, state);
    RealLocalContainer.starting = Promise.allSettled([starting]);
    await starting;
  }

  protected async start(signal: AbortSignal) {
    await Docker.start(this.name, signal);
  }

  // Starts the container created, whose ID is created, in place of the one there before, if the
  // state that was in (before) says there was one. That one stops first, as the two have the same
  // volumes, and is removed once the new one has started, which takes its name. When that one
  // can't stop, or the new one can't start, the new one is removed instead, and the one before
  // starts again.
  private async startInPlace(created: string, before: ContainerState) {
    try {
      if (before !== ContainerStates.MISSING) await Docker.stop(this.name);
      await Docker.start(created);
    } catch (error) {
      await Docker.remove(created);
      if (before === ContainerStates.RUNNING) await Docker.start(this.name);
      throw error;
    }
    if (before === ContainerStates.MISSING) return;
    await Docker.remove(this.name);
    await Docker.rename(created, this.name);
  }

  // What Docker creates the container with, as options of docker create, which the tests read:
  // the container as the host's setup creates it (see AppContainer.settings), with the folder at
  // mount mounted, if there's one, but with no port of the local machine's, as the app reaches
  // it with docker, so nothing else on the network does.
  settings(mount?: string) {
    return [
      '--restart',
      'unless-stopped',
      ...RealLocalContainer.VOLUMES.flatMap(([suffix, at]) => ['-v', `${this.name}-${suffix}:${at}`]),
      ...(mount === undefined ? [] : ['--mount', Docker.bindMount(mount, MountedFolder.TARGET)]),
      '--log-driver',
      'json-file',
      '--log-opt',
      'max-size=10m',
      '--log-opt',
      'max-file=3',
    ];
  }
}
