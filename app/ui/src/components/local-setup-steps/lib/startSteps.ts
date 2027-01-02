import { MountedFolder } from '../../../../../host/src/host/container/mountedFolder.ts';
import type { HostProblem, LocalSetupState } from '../../../lib/bridge.ts';
import { ContainerImage } from '../../../lib/containerImage.ts';
import type { SetupStep } from '../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';

// The steps of getting the app's container running on the local machine, as Add a container
// shows them, from where the app has got to with it (LocalSetupState): finding Docker, and the
// folder to mount, if there's one, downloading the container's image and starting the
// container. All of them show from the start, so you see what's to come, and each says what
// it's doing, and then what came of it.
export class StartSteps {
  // What downloading the image does, as Docker's command.
  private static readonly PULL = `docker pull ${ContainerImage.NAME}`;

  // A megabyte, as Docker counts it.
  private static readonly MB = 1_000_000;

  // The steps, in the order they run, as they are now.
  static of(state: LocalSetupState): SetupStep[] {
    const { mount } = state;
    const folder = mount === undefined ? [] : [StartSteps.folder(state, mount)];
    return [StartSteps.docker(state), ...folder, { ...StartSteps.download(state), command: StartSteps.PULL }, { ...StartSteps.start(state), command: StartSteps.run(mount) }];
  }

  // What starting the container does, with the folder mount mounted in it, if there's one, as
  // Docker's command.
  private static run(mount?: string) {
    const mounting = mount === undefined ? '' : `--mount "type=bind,source=${mount},target=${MountedFolder.TARGET}" `;
    return `docker run -d ${mounting}${ContainerImage.NAME}`;
  }

  // The app looks for Docker until it's there, so what keeps it from being there is yours
  // to do something about, and not where it ends.
  private static docker(state: LocalSetupState): SetupStep {
    if (state.step === 'idle') return { id: 'docker', state: SetupStepStates.PENDING, title: 'Look for Docker' };
    if (state.step !== 'docker') return { id: 'docker', state: SetupStepStates.DONE, title: 'Docker is running' };
    if (state.problem) return { id: 'docker', state: SetupStepStates.NEEDS_INPUT, ...StartSteps.wordsOf(state.problem) };
    return { id: 'docker', state: SetupStepStates.RUNNING, title: 'Looking for Docker' };
  }

  // You may still be typing the folder's path when it isn't there, so Try again then leaves the
  // focus in its field.
  private static folder(state: LocalSetupState, mount: string): SetupStep {
    if (state.step === 'docker') return { id: 'folder', state: SetupStepStates.PENDING, title: 'Look for the folder' };
    if (state.step === 'folder') return { id: 'folder', state: SetupStepStates.RUNNING, title: 'Looking for the folder', detail: mount };
    if (StartSteps.failedAt(state, 'folder') && state.problem) return { id: 'folder', state: SetupStepStates.FAILED, ...StartSteps.wordsOf(state.problem), keepsFocus: true };
    return { id: 'folder', state: SetupStepStates.DONE, title: 'Found the folder', detail: mount };
  }

  private static download(state: LocalSetupState): SetupStep {
    if (['idle', 'docker', 'folder'].includes(state.step) || StartSteps.failedAt(state, 'folder')) return { id: 'download', state: SetupStepStates.PENDING, title: "Download the container's image" };
    if (state.step === 'download') {
      const running: SetupStep = { id: 'download', state: SetupStepStates.RUNNING, title: "Downloading the container's image" };
      if (state.size === undefined || state.received === undefined) return running;
      return { ...running, detail: `${StartSteps.megabytes(state.received)} of ${StartSteps.megabytes(state.size)} MB`, progress: state.received / state.size };
    }
    if (state.step === 'extract') return { id: 'download', state: SetupStepStates.RUNNING, title: "Extracting the container's image", ...StartSteps.sizeOf(state) };
    if (StartSteps.failedAt(state, 'download') && state.problem) return { id: 'download', state: SetupStepStates.FAILED, ...StartSteps.wordsOf(state.problem) };
    if (state.size === undefined) return { id: 'download', state: SetupStepStates.FOUND, title: 'The container is already here' };
    return { id: 'download', state: SetupStepStates.DONE, title: "Downloaded the container's image", ...StartSteps.sizeOf(state) };
  }

  private static start(state: LocalSetupState): SetupStep {
    if (state.step === 'start') return { id: 'start', state: SetupStepStates.RUNNING, title: 'Starting the container' };
    if (state.step === 'connected') return { id: 'start', state: SetupStepStates.DONE, title: 'The container is running' };
    if (state.step === 'recreate') return StartSteps.recreate(state);
    if (StartSteps.failedAt(state, 'start') && state.problem) return { id: 'start', state: SetupStepStates.FAILED, ...StartSteps.wordsOf(state.problem) };
    return { id: 'start', state: SetupStepStates.PENDING, title: 'Start the container' };
  }

  // The container is there without the folder to mount, or still has one that it's not to have
  // any more, which only you can say is worth stopping what runs there for.
  private static recreate({ mount }: LocalSetupState): SetupStep {
    return {
      id: 'start',
      state: SetupStepStates.NEEDS_INPUT,
      title: mount === undefined ? 'The container still has a folder mounted' : "The container doesn't have the folder mounted",
      fix: "Docker can change that only by recreating the container, which stops the sessions running there. It keeps its projects, and Claude's sign-in and history. What Claude installed there with sudo is lost.",
      action: 'Recreate the container',
    };
  }

  private static failedAt(state: LocalSetupState, step: string) {
    return state.step === 'failed' && state.at === step;
  }

  // What keeps a step from going on, as its line, which ends without the sentence's full
  // stop, as the others do, and what to do about it.
  private static wordsOf({ what, fix }: HostProblem) {
    return { title: what.replace(/\.$/, ''), fix };
  }

  private static sizeOf({ size }: { size?: number }) {
    return size === undefined ? {} : { detail: `${StartSteps.megabytes(size)} MB` };
  }

  private static megabytes(bytes: number) {
    return Math.round(bytes / StartSteps.MB);
  }
}
