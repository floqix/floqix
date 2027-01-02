// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the app's container on the local machine, which the app finds,
// creates, starts and connects to itself, without SSH, as the user agreed: the real one
// (RealLocalContainer), which Docker runs; a mock of it, in an app started with --mock-hosts
// (MockLocalContainer); and the one that the tests script (ScriptedLocalContainer).
// LocalContainerProvider says which of them the app uses. Setting it up and updating it take
// the same steps whichever it is, and each asks Docker in its own way. It can have a folder of
// the local machine's mounted (see MountedFolder), which Docker does only as it creates a
// container, so one that's there already is recreated for it.
import { MountedFolder } from '../../../../host/src/host/container/mountedFolder.ts';
import type { HostProblem, LocalSetupRequest, LocalSetupState } from '../bridge.ts';
import { HostLine } from '../hostLine.ts';
import { HostServerConnection, type ConnectCommand } from '../hostServerConnection.main.ts';
import type { SetupRun } from '../setup-run/setupRun.main.ts';
import { SetupProblems } from '../setupProblems.main.ts';
import { ContainerStates } from './container-state/containerStates.main.ts';
import { DownloadProgress } from './downloadProgress.main.ts';
import type { FoundContainer } from './interfaces/FoundContainer.main.ts';
import type { PullLine } from './interfaces/PullLine.main.ts';

// What kept the container from being set up, as the state that the run ends in (state):
// problem, at the look for the folder to mount, at the download of the image, or as the
// container starts, with how big the image it downloaded is, if it did (downloaded); or that it
// has to be recreated first, which you haven't said it may be.
class SetupFailure extends Error {
  readonly state: LocalSetupState;

  static ofFolder(problem: HostProblem) {
    return new SetupFailure(problem.what, { step: 'failed', at: 'folder', problem });
  }

  static ofDownload(problem: HostProblem) {
    return new SetupFailure(problem.what, { step: 'failed', at: 'download', problem });
  }

  static ofStart(problem: HostProblem, downloaded: { size?: number } = {}) {
    return new SetupFailure(problem.what, { step: 'failed', at: 'start', problem, ...downloaded });
  }

  static needsRecreating() {
    return new SetupFailure('The container has to be recreated.', { step: 'recreate' });
  }

  private constructor(why: string, state: LocalSetupState) {
    super(why);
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

  // The folder that the container is to have mounted, or has already, if there's one.
  private mounting: { mount?: string } = {};

  // Gets the container running and reaches it, for Add a container and Reconnect (see
  // HostSetupSteps), all by itself, as little in it is yours to do but having Docker running:
  // waits for Docker while it isn't there; starts the container when it's stopped; and when
  // there's none, downloads its image and creates it, with the folder that request gives
  // mounted. One that's there already, with another folder or with none, is recreated only when
  // request says that it may be, as that stops the sessions running there. It says how far all
  // that has got as it goes, through run (LocalSetupState), and resolves once the container has
  // answered, or once something keeps it from going on.
  async setUp(run: SetupRun<LocalSetupState>, { mount, recreate = false }: LocalSetupRequest = {}) {
    await this.reach(run, async () => {
      this.toMount(mount);
      const found = await this.awaitDocker(run);
      if (mount === undefined) this.toMount(found.mount);
      const canStay = MountedFolder.isSame(this.mounting.mount ?? '', found.mount ?? '');
      if (canStay && found.state === ContainerStates.RUNNING) return;
      await this.checkFolder(run, SetupProblems.ofFolder);
      if (canStay && found.state === ContainerStates.STOPPED) await this.startAgain(run);
      else if (recreate || found.state === ContainerStates.MISSING) await this.createFromImage(run);
      else throw SetupFailure.needsRecreating();
    });
  }

  // Updates the container, and reaches it, saying how far that has got as setUp does: looks for
  // the folder it has mounted, if it has one, downloads the latest image, and only once that has
  // come, recreates the container from it, with the volumes and the folder it had, so a folder
  // that's gone or a download that fails leaves the container as it was. When there's none, it
  // creates one, as setUp does.
  async update(run: SetupRun<LocalSetupState>) {
    await this.reach(run, async () => {
      const found = await this.awaitDocker(run);
      this.toMount(found.mount);
      await this.checkFolder(run, SetupProblems.ofMountedFolder);
      await this.createFromImage(run, found.state !== ContainerStates.MISSING);
    });
  }

  // Joins a connection to the host server in the container, once what joins it has started, or
  // rejects with what kept that from starting.
  abstract connect(): Promise<ConnectCommand>;

  // The container as it is now, or a rejection with what Docker said when it can't tell, as when
  // it isn't running, or an error with the code ENOENT when there's no Docker.
  protected abstract find(signal: AbortSignal): Promise<FoundContainer>;

  // Whether there's a folder at path on the local machine.
  protected abstract hasFolder(path: string): Promise<boolean>;

  // Downloads the container's image, the latest, handing onLine each line Docker says of it.
  protected abstract downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal): Promise<void>;

  // Creates the container and starts it, from the image that's here, with the folder at mount
  // mounted, if there's one. It takes the place of the container that's there, if there is, with
  // its volumes, and when it can't, leaves that one as it was.
  protected abstract create(signal: AbortSignal, mount?: string): Promise<void>;

  // Starts the container again, which was stopped.
  protected abstract start(signal: AbortSignal): Promise<void>;

  // Reaches the container once getRunning has it running, and says that it's connected, or what
  // kept it from being.
  private async reach(run: SetupRun<LocalSetupState>, getRunning: () => Promise<void>) {
    this.downloaded = {};
    this.mounting = {};
    try {
      await getRunning();
      await this.awaitAnswer(run);
      this.say(run, { step: 'connected', reach: HostLine.LOCAL_MACHINE, ...this.downloaded });
    } catch (error) {
      this.say(run, error instanceof SetupFailure ? error.state : { step: 'failed', at: 'start', problem: SetupProblems.ofStart(error) });
    }
  }

  // The container is to have the folder at mount mounted, or none when there's none or it's ''.
  private toMount(mount?: string) {
    this.mounting = mount ? { mount } : {};
  }

  // Says through run where it has got to (state), with the folder that the container is to have.
  private say(run: SetupRun<LocalSetupState>, state: LocalSetupState) {
    run.say({ ...state, ...this.mounting });
  }

  // The container as it is now, once Docker answers, however long that takes, saying why it
  // doesn't in the meantime.
  private async awaitDocker(run: SetupRun<LocalSetupState>): Promise<FoundContainer> {
    this.say(run, { step: 'docker' });
    for (;;) {
      try {
        return await this.find(run.signal);
      } catch (error) {
        this.say(run, { step: 'docker', problem: SetupProblems.ofDocker(error) });
      }
      await run.wait(LocalContainer.LOOK_MS);
    }
  }

  // Looks for the folder to mount, if there's one, and when it isn't there, gives up with what
  // to do about that (problemOf), before anything is downloaded or stopped for it. Docker says
  // so too on some systems, but on Windows, Docker Desktop creates a folder that isn't there,
  // and mounts that.
  private async checkFolder(run: SetupRun<LocalSetupState>, problemOf: (path: string) => HostProblem) {
    const { mount } = this.mounting;
    if (mount === undefined) return;
    this.say(run, { step: 'folder' });
    if (!(await this.hasFolder(mount))) throw SetupFailure.ofFolder(problemOf(mount));
  }

  // Downloads the container's image, and creates the container from it, in place of the one
  // that's there, if there is. When the image doesn't come, one that's here already does, so it
  // tries that before it gives up, unless it's for the latest alone (latest), as an update is.
  private async createFromImage(run: SetupRun<LocalSetupState>, latest = false) {
    const undownloaded = await this.download(run);
    run.signal.throwIfAborted();
    if (undownloaded && latest) throw SetupFailure.ofDownload(undownloaded);
    if (!undownloaded) this.say(run, { step: 'start', ...this.downloaded });
    const { mount } = this.mounting;
    try {
      await this.create(run.signal, mount);
    } catch (error) {
      if (undownloaded) throw SetupFailure.ofDownload(undownloaded);
      throw SetupFailure.ofStart(SetupProblems.ofStart(error, mount), this.downloaded);
    }
  }

  // Downloads the container's image, saying how much of it has come, and resolves with
  // what kept it from coming, or with nothing once it has.
  private async download(run: SetupRun<LocalSetupState>) {
    const progress = new DownloadProgress();
    const began = Date.now();
    this.say(run, { step: 'download', received: 0 });
    const telling = setInterval(() => {
      if (Date.now() - began >= LocalContainer.SIZE_KNOWN_MS) this.say(run, LocalContainer.stateOf(progress));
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
    this.say(run, { step: 'start' });
    try {
      await this.start(run.signal);
    } catch (error) {
      throw SetupFailure.ofStart(SetupProblems.ofStart(error, this.mounting.mount));
    }
  }

  // Resolves once the container has answered the app, trying again while it may still be
  // starting.
  private async awaitAnswer(run: SetupRun<LocalSetupState>) {
    this.say(run, { step: 'start', ...this.downloaded });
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
