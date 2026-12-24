// Runs in the main process (see the top of main.ts): a stand-in for this computer's Docker,
// in an app started with --mock-hosts, which runs no docker (see PretendHosts), for Add a
// container's setup on this computer (LocalSetup). Docker is running, with no container in
// it until Add a container has made one; the container's image downloads in a few seconds;
// and the container starts, and answers. What happens in it, a test can hold back (see
// PretendEvents): Docker then isn't running until docker-running has happened, and the
// download stops at two thirds until downloaded has.
import { setTimeout as sleep } from 'node:timers/promises';
import type { ContainerState } from '../../../../../../../../../lib/docker/docker.main.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import type { PullLine } from '../../../../../../../../../lib/interfaces/PullLine.main.ts';
import { PretendEvents } from '../../../../../../../../../lib/pretendEvents.main.ts';
import { PretendHosts } from '../../../../../../../../../lib/pretendHosts.main.ts';

export class PretendDocker {
  // The layers of the container's image that take any time to download, with their sizes in
  // bytes, as GitHub publishes it for a computer with an Intel or AMD processor.
  private static readonly LAYERS = [
    { id: 'system', size: 29_900_000 },
    { id: 'tools', size: 213_200_000 },
    { id: 'claude', size: 52_900_000 },
  ];

  // How long each thing takes, in ms.
  private static readonly LOOK_MS = 700;
  private static readonly DOWNLOAD_MS = 4600;
  private static readonly SAY_MS = 100;
  private static readonly UNPACK_MS = 1200;
  private static readonly START_MS = 900;

  // How much of the image has come while a test holds the download back.
  private static readonly HELD_SHARE = 2 / 3;

  async find(signal: AbortSignal): Promise<ContainerState> {
    await sleep(PretendDocker.LOOK_MS, undefined, { signal });
    if (!PretendEvents.hasHappened('docker-running', Date.now(), 0)) throw new Error('error during connect: Docker is a stand-in, which a test has yet to start.');
    return PretendHosts.has(HostLine.THIS_COMPUTER) ? 'running' : 'missing';
  }

  async pull(onLine: (line: PullLine) => void, signal: AbortSignal) {
    const began = Date.now();
    while (!PretendEvents.hasHappened('downloaded', began, PretendDocker.DOWNLOAD_MS)) {
      PretendDocker.say(onLine, PretendEvents.HELD ? PretendDocker.HELD_SHARE : (Date.now() - began) / PretendDocker.DOWNLOAD_MS);
      await sleep(PretendDocker.SAY_MS, undefined, { signal });
    }
    for (const { id } of PretendDocker.LAYERS) onLine({ id, status: 'Download complete' });
    await sleep(PretendDocker.UNPACK_MS, undefined, { signal });
  }

  async create(signal: AbortSignal) {
    await sleep(PretendDocker.START_MS, undefined, { signal });
    await PretendHosts.reached(HostLine.THIS_COMPUTER);
  }

  // It's never asked for, as the stand-in's container is never stopped.
  async start(_signal: AbortSignal) {}

  connect() {
    return PretendHosts.command(HostLine.THIS_COMPUTER);
  }

  // Says that share of each layer has come, from 0 to 1.
  private static say(onLine: (line: PullLine) => void, share: number) {
    for (const { id, size } of PretendDocker.LAYERS) {
      onLine({ id, status: 'Downloading', progressDetail: { current: Math.round(size * Math.min(share, 1)), total: size } });
    }
  }
}
