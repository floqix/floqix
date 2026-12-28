import type { HostProblem, LocalSetupState } from '../../../lib/bridge.ts';
import { ContainerImage } from '../../../lib/containerImage.ts';
import type { SetupStep } from '../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';

// The three steps of getting the app's container running on the local machine, as Add a
// container shows them, from where the app has got to with it (LocalSetupState): finding
// Docker, downloading the container's image and starting the container. All three show
// from the start, so you see what's to come, and each says what it's doing, and then what
// came of it.
export class StartSteps {
  // What downloading the image and starting the container do, as Docker's commands: the
  // app asks the Docker daemon itself, rather than run the Docker CLI.
  private static readonly PULL = `docker pull ${ContainerImage.NAME}`;
  private static readonly RUN = `docker run -d ${ContainerImage.NAME}`;

  // A megabyte, as Docker counts it.
  private static readonly MB = 1_000_000;

  // The steps, in the order they run, as they are now.
  static of(state: LocalSetupState): SetupStep[] {
    return [StartSteps.docker(state), { ...StartSteps.download(state), command: StartSteps.PULL }, { ...StartSteps.start(state), command: StartSteps.RUN }];
  }

  // The app looks for Docker until it's there, so what keeps it from being there is yours
  // to do something about, and not where it ends.
  private static docker(state: LocalSetupState): SetupStep {
    if (state.step !== 'docker') return { id: 'docker', state: SetupStepStates.DONE, title: 'Docker is running' };
    if (state.problem) return { id: 'docker', state: SetupStepStates.NEEDS_INPUT, ...StartSteps.wordsOf(state.problem) };
    return { id: 'docker', state: SetupStepStates.RUNNING, title: 'Looking for Docker' };
  }

  private static download(state: LocalSetupState): SetupStep {
    if (state.step === 'docker') return { id: 'download', state: SetupStepStates.PENDING, title: "Download the container's image" };
    if (state.step === 'download') {
      const running: SetupStep = { id: 'download', state: SetupStepStates.RUNNING, title: "Downloading the container's image" };
      if (state.size === undefined || state.received === undefined) return running;
      return { ...running, detail: `${StartSteps.megabytes(state.received)} of ${StartSteps.megabytes(state.size)} MB`, progress: state.received / state.size };
    }
    if (state.step === 'extract') return { id: 'download', state: SetupStepStates.RUNNING, title: "Extracting the container's image", ...StartSteps.sizeOf(state) };
    if (state.step === 'failed' && state.at === 'download' && state.problem) return { id: 'download', state: SetupStepStates.FAILED, ...StartSteps.wordsOf(state.problem) };
    if (state.size === undefined) return { id: 'download', state: SetupStepStates.FOUND, title: 'The container is already here' };
    return { id: 'download', state: SetupStepStates.DONE, title: "Downloaded the container's image", ...StartSteps.sizeOf(state) };
  }

  private static start(state: LocalSetupState): SetupStep {
    if (state.step === 'start') return { id: 'start', state: SetupStepStates.RUNNING, title: 'Starting the container' };
    if (state.step === 'connected') return { id: 'start', state: SetupStepStates.DONE, title: 'The container is running' };
    if (state.step === 'failed' && state.at === 'start' && state.problem) return { id: 'start', state: SetupStepStates.FAILED, ...StartSteps.wordsOf(state.problem) };
    return { id: 'start', state: SetupStepStates.PENDING, title: 'Start the container' };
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
