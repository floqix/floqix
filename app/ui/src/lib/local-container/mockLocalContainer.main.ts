// Runs in the main process (see the top of main.ts): a mock of the app's container on the
// local machine, in an app started with --mock-hosts, which runs no docker (see MockHosts).
// Docker is running, with no container in it until Add a container has created one; the
// container's image downloads in a few seconds; and the container starts, and answers. Any
// folder can be mounted in it, but one with missing in its path, which isn't there, and one with
// gone in it is there only until the container has it mounted. What happens in it, a test can
// hold back, or have fail (see MockHostsFeeder): Docker then isn't running until docker-running
// has happened, the download stops at two thirds until downloaded has, and the container is
// starting until started has. An image that didn't download isn't there from before either.
import { setTimeout as sleep } from 'node:timers/promises';
import { ContainerImage } from '../containerImage.ts';
import { ContainerStates } from './container-state/containerStates.main.ts';
import { HostLine } from '../hostLine.ts';
import type { FoundContainer } from './interfaces/FoundContainer.main.ts';
import type { PullLine } from './interfaces/PullLine.main.ts';
import { MockHostsFeeder } from '../mock-hosts/mockHostsFeeder.main.ts';
import { OutsideEvents } from '../mock-hosts/outside-event/outsideEvents.main.ts';
import { MockHosts } from '../mock-hosts/mockHosts.main.ts';
import { LocalContainer } from './localContainer.main.ts';

export class MockLocalContainer extends LocalContainer {
  // The layers of the container's image that take any time to download, with their sizes in
  // bytes, as GitHub publishes it for linux/amd64.
  private static readonly LAYERS = [
    { id: 'system', size: 29_900_000 },
    { id: 'tools', size: 48_800_000 },
    { id: 'node', size: 52_300_000 },
  ];

  // How long each thing takes, in ms.
  private static readonly FIND_MS = 700;
  private static readonly DOWNLOAD_MS = 4600;
  private static readonly SAY_MS = 100;
  private static readonly EXTRACT_MS = 1200;
  private static readonly START_MS = 900;

  // How much of the image has come while a test holds the download back.
  private static readonly HELD_SHARE = 2 / 3;

  // The folder that the mock's container has mounted, if it has one.
  private static mount?: string;

  // Whether the image has come.
  private hasImage = false;

  connect() {
    return MockHosts.command(HostLine.LOCAL_MACHINE);
  }

  protected async find(signal: AbortSignal): Promise<FoundContainer> {
    await sleep(MockLocalContainer.FIND_MS, undefined, { signal });
    if (!MockHostsFeeder.hasHappened(OutsideEvents.DOCKER_RUNNING, Date.now(), 0)) throw new Error('error during connect: Docker is a mock, which a test has yet to start.');
    if (!MockHosts.has(HostLine.LOCAL_MACHINE)) return { state: ContainerStates.MISSING };
    return { state: ContainerStates.RUNNING, mount: MockLocalContainer.mount };
  }

  protected async hasFolder(path: string) {
    const gone = path.includes('gone') && path === MockLocalContainer.mount;
    return !gone && !path.includes('missing');
  }

  // Says how much has come at least once, even when a test has had it all come from the
  // start, as docker does of an image that isn't on the machine yet.
  protected async downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal) {
    const began = Date.now();
    do {
      MockLocalContainer.say(onLine, MockHostsFeeder.HELD ? MockLocalContainer.HELD_SHARE : (Date.now() - began) / MockLocalContainer.DOWNLOAD_MS);
      await sleep(MockLocalContainer.SAY_MS, undefined, { signal });
    } while (!MockHostsFeeder.hasHappened(OutsideEvents.DOWNLOADED, began, MockLocalContainer.DOWNLOAD_MS));
    for (const { id } of MockLocalContainer.LAYERS) onLine({ id, status: 'Download complete' });
    await sleep(MockLocalContainer.EXTRACT_MS, undefined, { signal });
    this.hasImage = true;
  }

  protected async create(signal: AbortSignal, mount?: string) {
    if (!this.hasImage) throw new Error(`Error response from daemon: No such image: ${ContainerImage.NAME}:${ContainerImage.TAG}`);
    await sleep(MockLocalContainer.START_MS, undefined, { signal });
    await MockHostsFeeder.waitFor(OutsideEvents.STARTED, 0);
    MockLocalContainer.mount = mount;
    // A container that takes another's place runs the latest version; a new one runs the version
    // the mock hosts start on, so that updating it can be tried.
    if (MockHosts.has(HostLine.LOCAL_MACHINE)) MockHosts.updated(HostLine.LOCAL_MACHINE);
    else MockHosts.reached(HostLine.LOCAL_MACHINE);
  }

  // It's never asked for, as the mock's container is never stopped.
  protected async start(_signal: AbortSignal) {}

  // Says that share of each layer has come, from 0 to 1.
  private static say(onLine: (line: PullLine) => void, share: number) {
    for (const { id, size } of MockLocalContainer.LAYERS) {
      onLine({ id, status: 'Downloading', progressDetail: { current: Math.round(size * Math.min(share, 1)), total: size } });
    }
  }
}
