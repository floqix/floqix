// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the app's container on the local machine, which the app finds,
// creates, starts and connects to itself, without SSH, as the user agreed: the real one
// (RealLocalContainer), which Docker runs; a mock of it, in an app started with --mock-hosts
// (MockLocalContainer); and the one that the tests script (ScriptedLocalContainer).
// LocalContainerProvider says which of them the app uses. Setting it up and updating it take
// the same steps whichever it is, and each asks Docker in its own way.
import type { HostProblem, LocalSetupState } from '../bridge.ts';
import { HostLine } from '../hostLine.ts';
import { HostServerConnection, type ConnectCommand } from '../hostServerConnection.main.ts';
import type { SetupRun } from '../setup-run/setupRun.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import type { ContainerState } from './container-state/containerState.main.ts';
import { ContainerStates } from './container-state/containerStates.main.ts';
import { DownloadProgress } from './downloadProgress.main.ts';
import type { PullLine } from './PullLine.main.ts';

// What kept the container from being set up, as the state that the run ends in (state):
// problem, at the download of the image, or as the container starts, with how big the image it
// downloaded is, if it did (downloaded).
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

export abstract class LocalContainer {
  // How often the app looks for Docker while it isn't there, in ms.
  private static readonly LOOK_MS = 2000;

  // How often the app says how much of the image has come, in ms, and how long it waits before
  // it says how big the image is, as Docker gives the sizes of its layers over the first
  // moment, and a progress bar that filled and then emptied would look broken.
  private static readonly PROGRESS_MS = 250;
  private static readonly SIZE_KNOWN_MS = 1000;

  // How long the container, once it's running, has to answer, in ms, and how long the app waits
  // between attempts: one that has just started takes a moment to accept connections.
  private static readonly ANSWER_MS = 30_000;
  private static readonly RETRY_MS = 500;

  // How big the image that was downloaded for the container is, in bytes, once it has come.
  private downloaded: { size?: number } = {};

  // Gets the container running and reaches it, for Add a container (see HostSetupSteps), all by
  // itself, as nothing in it is yours to do but having Docker running: waits for Docker while
  // it isn't there; starts the container when it's stopped; and when there's none, downloads
  // its image and creates it. It says how far that has got as it goes, through run
  // (LocalSetupState), and resolves once the container has answered, or once something keeps
  // it from going on.
  async setUp(run: SetupRun<LocalSetupState>) {
    await this.reach(run, async () => {
      const state = await this.awaitState(run);
      if (state === ContainerStates.MISSING) await this.createFromImage(run);
      else if (state === ContainerStates.STOPPED) await this.startAgain(run);
    });
  }

  // Updates the container, and reaches it, saying how far that has got as setUp does: downloads
  // the latest image, and only once it has come, removes the container and creates it again
  // from that image, keeping its volumes, so a download that fails leaves the container as it
  // was. When there's none, it creates one, as setUp does.
  async update(run: SetupRun<LocalSetupState>) {
    await this.reach(run, async () => {
      const state = await this.awaitState(run);
      if (state === ContainerStates.MISSING) await this.createFromImage(run);
      else await this.recreate(run);
    });
  }

  // Joins a connection to the host server in the container, once what joins it has started, or
  // rejects with what kept that from starting.
  abstract connect(): Promise<ConnectCommand>;

  // What state the container is in, or a rejection with what Docker said when it can't tell,
  // as when it isn't running, or an error with the code ENOENT when there's no Docker.
  protected abstract find(signal: AbortSignal): Promise<ContainerState>;

  // Downloads the container's image, the latest, handing onLine each line Docker says of it.
  protected abstract downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal): Promise<void>;

  // Creates the container and starts it, from the image that's here, which Docker downloads
  // itself when there's none.
  protected abstract create(signal: AbortSignal): Promise<void>;

  // Removes the container, running or not, but not its volumes, which a container created
  // after it takes up, as one recreated from a newer image does.
  protected abstract remove(signal: AbortSignal): Promise<void>;

  // Starts the container again, which was stopped.
  protected abstract start(signal: AbortSignal): Promise<void>;

  // Reaches the container once getRunning has it running, and says that it's connected, or what
  // kept it from being.
  private async reach(run: SetupRun<LocalSetupState>, getRunning: () => Promise<void>) {
    this.downloaded = {};
    try {
      await getRunning();
      await this.awaitAnswer(run);
      run.say({ step: 'connected', reach: HostLine.LOCAL_MACHINE, ...this.downloaded });
    } catch (error) {
      run.say(error instanceof SetupFailure ? error.state : { step: 'failed', at: 'start', problem: SetupProblems.ofStart(error) });
    }
  }

  // What state the container is in, once Docker answers, however long that takes, saying why it
  // doesn't in the meantime.
  private async awaitState(run: SetupRun<LocalSetupState>): Promise<ContainerState> {
    run.say({ step: 'docker' });
    for (;;) {
      try {
        return await this.find(run.signal);
      } catch (error) {
        run.say({ step: 'docker', problem: SetupProblems.ofDocker(error) });
      }
      await run.wait(LocalContainer.LOOK_MS);
    }
  }

  // Downloads the container's image, and creates the container from it. When the image
  // doesn't come, one that's here already does, so it tries that before it gives up.
  private async createFromImage(run: SetupRun<LocalSetupState>) {
    const undownloaded = await this.download(run);
    run.signal.throwIfAborted();
    if (!undownloaded) run.say({ step: 'start', ...this.downloaded });
    try {
      await this.create(run.signal);
    } catch (error) {
      if (undownloaded) throw SetupFailure.ofDownload(undownloaded);
      throw SetupFailure.ofStart(SetupProblems.ofStart(error), this.downloaded);
    }
  }

  // Downloads the latest image, and only once it has come, removes the container and
  // creates it again from that image, with the volumes it had.
  private async recreate(run: SetupRun<LocalSetupState>) {
    const undownloaded = await this.download(run);
    if (undownloaded) throw SetupFailure.ofDownload(undownloaded);
    run.signal.throwIfAborted();
    run.say({ step: 'start', ...this.downloaded });
    try {
      await this.remove(run.signal);
      await this.create(run.signal);
    } catch (error) {
      throw SetupFailure.ofStart(SetupProblems.ofStart(error), this.downloaded);
    }
  }

  // Downloads the container's image, saying how much of it has come, and resolves with
  // what kept it from coming, or with nothing once it has.
  private async download(run: SetupRun<LocalSetupState>) {
    const progress = new DownloadProgress();
    const began = Date.now();
    run.say({ step: 'download', received: 0 });
    const telling = setInterval(() => {
      if (Date.now() - began >= LocalContainer.SIZE_KNOWN_MS) run.say(LocalContainer.stateOf(progress));
    }, LocalContainer.PROGRESS_MS);
    try {
      await this.downloadImage((line) => progress.read(line), run.signal);
      this.downloaded = LocalContainer.sizeOf(progress);
      return undefined;
    } catch (error) {
      return SetupProblems.ofDownload(error);
    } finally {
      clearInterval(telling);
    }
  }

  // Starts the container that's there, but stopped.
  private async startAgain(run: SetupRun<LocalSetupState>) {
    run.say({ step: 'start' });
    try {
      await this.start(run.signal);
    } catch (error) {
      throw SetupFailure.ofStart(SetupProblems.ofStart(error));
    }
  }

  // Resolves once the container has answered the app, trying again while it may still be
  // starting.
  private async awaitAnswer(run: SetupRun<LocalSetupState>) {
    run.say({ step: 'start', ...this.downloaded });
    const began = Date.now();
    for (;;) {
      try {
        const connection = await HostServerConnection.open(await this.connect(), 'container');
        connection.close();
        return;
      } catch (error) {
        const late = Date.now() - began >= LocalContainer.ANSWER_MS;
        if (late || SetupProblems.isAnotherVersion(error)) {
          throw SetupFailure.ofStart(SetupProblems.ofConnection(error), this.downloaded);
        }
      }
      await run.wait(LocalContainer.RETRY_MS);
    }
  }

  // Where a download that has got as far as progress is.
  private static stateOf(progress: DownloadProgress): LocalSetupState {
    const size = LocalContainer.sizeOf(progress);
    return progress.isWhole() ? { step: 'extract', ...size } : { step: 'download', received: progress.received(), ...size };
  }

  // How big the image is, as a state says it, once Docker has said anything of it.
  private static sizeOf(progress: DownloadProgress) {
    return progress.size() > 0 ? { size: progress.size() } : {};
  }
}
