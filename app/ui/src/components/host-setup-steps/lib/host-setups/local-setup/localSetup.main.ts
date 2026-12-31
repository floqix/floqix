// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: getting the app's container running on the local machine and reaching it, for
// Add a container (see HostSetupSteps), all by itself, as nothing in it is yours to do but having
// Docker running: it finds Docker, waiting for it while it isn't there; connects to the
// container when it's running, and starts it when it's stopped; and when there's none,
// downloads its image and creates it. It tells how far it has got as it goes
// (LocalSetupState), and ends once the container has answered, or once something keeps it
// from going on. To update the container (recreate), it downloads the latest image first,
// and only then removes the container and creates it again from that image, keeping its
// volumes, so a download that fails leaves the container as it was.
import type { HostProblem, LocalSetupState } from '../../../../../lib/bridge.ts';
import type { ContainerState } from '../../../../../lib/local-container/container-state/containerState.main.ts';
import { ContainerStates } from '../../../../../lib/local-container/container-state/containerStates.main.ts';
import { HostLine } from '../../../../../lib/hostLine.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { HostSetup } from '../hostSetup.main.ts';
import { DownloadProgress } from './downloadProgress.main.ts';
import type { LocalContainer } from '../../../../../lib/local-container/localContainer.main.ts';

// What kept a setup from going on, as the state it ends in (state): problem, at the download
// of the image, or as the container starts, with how big the image it downloaded is, if it
// did (downloaded).
class SetupFailure extends Error {
  readonly state: LocalSetupState;

  static ofDownload(problem: HostProblem) {
    return new SetupFailure(problem, { step: 'failed', at: 'download', problem });
  }

  static ofStart(problem: HostProblem, downloaded: { size?: number } = {}) {
    return new SetupFailure(problem, { step: 'failed', at: 'start', problem, ...downloaded });
  }

  private constructor(problem: HostProblem, state: LocalSetupState) {
    super(problem.what);
    this.state = state;
  }
}

export class LocalSetup extends HostSetup<LocalSetupState> {
  // How often it looks for Docker while it isn't there, in ms.
  private static readonly LOOK_MS = 2000;

  // How often it says how much of the image has come, in ms, and how long it waits before it
  // says how big the image is, as Docker gives the sizes of its layers over the first
  // moment, and a progress bar that filled and then emptied would look broken.
  private static readonly PROGRESS_MS = 250;
  private static readonly SIZE_KNOWN_MS = 1000;

  // How long a container that's running has to answer, in ms, and how long it waits
  // between attempts: one that has just started takes a moment to accept connections.
  private static readonly ANSWER_MS = 30_000;
  private static readonly RETRY_MS = 500;

  private readonly container: LocalContainer;
  private readonly recreate: boolean;
  // How big the image it downloaded is, in bytes, once it has.
  private downloaded: { size?: number } = {};

  // A setup of container, which tells how far it has got, and recreates the
  // container from the latest image when it's there, to update it (recreate).
  constructor(container: LocalContainer, tell: (state: LocalSetupState) => void, recreate = false) {
    super(tell);
    this.container = container;
    this.recreate = recreate;
  }

  protected async setUp() {
    const state = await this.find();
    if (state === ContainerStates.MISSING) await this.create();
    else if (this.recreate) await this.recreateContainer();
    else if (state === ContainerStates.STOPPED) await this.startAgain();
    await this.connect();
    this.say({ step: 'connected', reach: HostLine.LOCAL_MACHINE, ...this.downloaded });
  }

  protected failed(error: unknown): LocalSetupState {
    return error instanceof SetupFailure ? error.state : { step: 'failed', at: 'start', problem: SetupProblems.ofStart(error) };
  }

  // Whether the container is there, once Docker answers, however long that takes, saying
  // why it doesn't in the meantime.
  private async find(): Promise<ContainerState> {
    this.say({ step: 'docker' });
    for (;;) {
      try {
        return await this.container.find(this.signal());
      } catch (error) {
        this.say({ step: 'docker', problem: SetupProblems.ofDocker(error) });
      }
      await this.wait(LocalSetup.LOOK_MS);
    }
  }

  // Downloads the container's image, and creates the container from it. When the image
  // doesn't come, one that's here already does, so it tries that before it gives up.
  private async create() {
    const undownloaded = await this.download();
    this.signal().throwIfAborted();
    if (!undownloaded) this.say({ step: 'start', ...this.downloaded });
    try {
      await this.container.create(this.signal());
    } catch (error) {
      if (undownloaded) throw SetupFailure.ofDownload(undownloaded);
      throw SetupFailure.ofStart(SetupProblems.ofStart(error), this.downloaded);
    }
  }

  // Downloads the latest image, and only once it has come, removes the container and
  // creates it again from that image, with the volumes it had.
  private async recreateContainer() {
    const undownloaded = await this.download();
    if (undownloaded) throw SetupFailure.ofDownload(undownloaded);
    this.signal().throwIfAborted();
    this.say({ step: 'start', ...this.downloaded });
    try {
      await this.container.remove(this.signal());
      await this.container.create(this.signal());
    } catch (error) {
      throw SetupFailure.ofStart(SetupProblems.ofStart(error), this.downloaded);
    }
  }

  // Downloads the container's image, saying how much of it has come, and resolves with
  // what kept it from coming, or with nothing once it has.
  private async download() {
    const progress = new DownloadProgress();
    const began = Date.now();
    this.say({ step: 'download', received: 0 });
    const telling = setInterval(() => {
      if (Date.now() - began >= LocalSetup.SIZE_KNOWN_MS) this.sayProgress(progress);
    }, LocalSetup.PROGRESS_MS);
    try {
      await this.container.downloadImage((line) => progress.read(line), this.signal());
      this.downloaded = LocalSetup.sizeOf(progress);
      return undefined;
    } catch (error) {
      return SetupProblems.ofDownload(error);
    } finally {
      clearInterval(telling);
    }
  }

  private sayProgress(progress: DownloadProgress) {
    const size = LocalSetup.sizeOf(progress);
    if (progress.isWhole()) this.say({ step: 'extract', ...size });
    else this.say({ step: 'download', received: progress.received(), ...size });
  }

  // Starts the container that's there, but stopped.
  private async startAgain() {
    this.say({ step: 'start' });
    try {
      await this.container.start(this.signal());
    } catch (error) {
      throw SetupFailure.ofStart(SetupProblems.ofStart(error));
    }
  }

  // Resolves once the container has answered the app, trying again while it may still be
  // starting.
  private async connect() {
    this.say({ step: 'start', ...this.downloaded });
    const began = Date.now();
    for (;;) {
      try {
        const connection = await HostServerConnection.open(await this.container.connect(), 'container');
        connection.close();
        return;
      } catch (error) {
        const late = Date.now() - began >= LocalSetup.ANSWER_MS;
        if (late || SetupProblems.isAnotherVersion(error)) {
          throw SetupFailure.ofStart(SetupProblems.ofConnection(error), this.downloaded);
        }
      }
      await this.wait(LocalSetup.RETRY_MS);
    }
  }

  // How big the image is, as a state says it, once Docker has said anything of it.
  private static sizeOf(progress: DownloadProgress) {
    return progress.size() > 0 ? { size: progress.size() } : {};
  }
}
