// Runs in the main process (see the top of main.ts): a mock of the local machine's Docker,
// in an app started with --mock-hosts, which runs no docker (see MockHosts), for Add a
// container's setup on the local machine (LocalSetup). Docker is running, with no
// container in it until Add a container has created one; the container's image downloads
// in a few seconds; and the container starts, and answers. What happens in it, a test can
// hold back, or have fail (see MockEvents): Docker then isn't running until docker-running has
// happened, the download stops at two thirds until downloaded has, and the container is
// starting until started has. An image that didn't download isn't there from before either.
import { setTimeout as sleep } from 'node:timers/promises';
import { ContainerImage } from '../../../../../lib/containerImage.ts';
import type { ContainerState } from '../../../../../lib/container-state/containerState.main.ts';
import { ContainerStates } from '../../../../../lib/container-state/containerStates.main.ts';
import { HostLine } from '../../../../../lib/hostLine.ts';
import type { PullLine } from '../../../../../lib/interfaces/PullLine.main.ts';
import { MockEvents } from '../../../../../lib/mockEvents.main.ts';
import { OutsideEvents } from '../../../../../lib/outside-event/outsideEvents.main.ts';
import { MockHosts } from '../../../../../lib/mockHosts.main.ts';

export class MockDocker {
  // The layers of the container's image that take any time to download, with their sizes in
  // bytes, as GitHub publishes it for linux/amd64.
  private static readonly LAYERS = [
    { id: 'system', size: 29_900_000 },
    { id: 'tools', size: 48_800_000 },
    { id: 'node', size: 52_300_000 },
  ];

  // How long each thing takes, in ms.
  private static readonly LOOK_MS = 700;
  private static readonly DOWNLOAD_MS = 4600;
  private static readonly SAY_MS = 100;
  private static readonly EXTRACT_MS = 1200;
  private static readonly START_MS = 900;

  // How much of the image has come while a test holds the download back.
  private static readonly HELD_SHARE = 2 / 3;

  // Whether the image has come.
  private hasImage = false;

  async find(signal: AbortSignal): Promise<ContainerState> {
    await sleep(MockDocker.LOOK_MS, undefined, { signal });
    if (!MockEvents.hasHappened(OutsideEvents.DOCKER_RUNNING, Date.now(), 0)) throw new Error('error during connect: Docker is a mock, which a test has yet to start.');
    return MockHosts.has(HostLine.LOCAL_MACHINE) ? ContainerStates.RUNNING : ContainerStates.MISSING;
  }

  // Says how much has come at least once, even when a test has had it all come from the
  // start, as docker does of an image that isn't on the machine yet.
  async pull(onLine: (line: PullLine) => void, signal: AbortSignal) {
    const began = Date.now();
    do {
      MockDocker.say(onLine, MockEvents.HELD ? MockDocker.HELD_SHARE : (Date.now() - began) / MockDocker.DOWNLOAD_MS);
      await sleep(MockDocker.SAY_MS, undefined, { signal });
    } while (!MockEvents.hasHappened(OutsideEvents.DOWNLOADED, began, MockDocker.DOWNLOAD_MS));
    for (const { id } of MockDocker.LAYERS) onLine({ id, status: 'Download complete' });
    await sleep(MockDocker.EXTRACT_MS, undefined, { signal });
    this.hasImage = true;
  }

  async create(signal: AbortSignal) {
    if (!this.hasImage) throw new Error(`Error response from daemon: No such image: ${ContainerImage.NAME}:${ContainerImage.TAG}`);
    await sleep(MockDocker.START_MS, undefined, { signal });
    await MockEvents.happens(OutsideEvents.STARTED, 0);
    // A container created again, to update it, runs the latest version; a new one runs the
    // version the mock hosts start on, so that updating it can be tried.
    if (MockHosts.has(HostLine.LOCAL_MACHINE)) MockHosts.updated(HostLine.LOCAL_MACHINE);
    else MockHosts.reached(HostLine.LOCAL_MACHINE);
  }

  // Leaves the mock's container there, as create recreates it.
  async remove(_signal: AbortSignal) {}

  // It's never asked for, as the mock's container is never stopped.
  async start(_signal: AbortSignal) {}

  connect() {
    return MockHosts.command(HostLine.LOCAL_MACHINE);
  }

  // Says that share of each layer has come, from 0 to 1.
  private static say(onLine: (line: PullLine) => void, share: number) {
    for (const { id, size } of MockDocker.LAYERS) {
      onLine({ id, status: 'Downloading', progressDetail: { current: Math.round(size * Math.min(share, 1)), total: size } });
    }
  }
}
