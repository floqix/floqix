import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import type { SetupPart, SetupState } from './interfaces/SetupState';
import type { StepStates } from './interfaces/StepStates';
import { PretendSetup } from './pretendSetup';

// A step the app does by itself, as a line: what it says, and in grey after it, what came
// of it.
type StepWords = { title: string; detail: string };

// One of the setup's three parts, as a line: where it has got to; its title; what's in it,
// for before it starts; and what it achieved, for once it has finished.
type PartWords = { mark: SetupStepState; title: string; contents: string; achieved: string };

// What a container's setup says in the app, the same in every option, so they differ only
// in how they lay it out: its parts, the steps the app does by itself, and what to do when
// nothing answers.
export class SetupWords {
  // The parts of a setup that have something to do, in order.
  static readonly PARTS = ['start', 'connect', 'sign-in'] as const satisfies readonly SetupPart[];

  // The steps the app does by itself to start the container on this computer, and to
  // connect to a container that's up, on either.
  static readonly START_STEPS: readonly (keyof StepStates)[] = ['docker', 'download', 'launch'];
  static readonly CONNECT_STEPS: readonly (keyof StepStates)[] = ['reach', 'verify'];

  // What the app calls the container: localhost for the one on this computer, as it does
  // now, or its computer's address.
  static nameOf(state: SetupState) {
    if (state.setupCase === 'this') return 'localhost';
    return state.address.trim() || 'the other computer';
  }

  // Where the container is, in a sentence.
  static placeOf(state: SetupState) {
    return state.setupCase === 'this' ? 'this computer' : SetupWords.nameOf(state);
  }

  // What's yours to do and what the app does by itself, under a popup's title.
  static summary(state: SetupState) {
    if (state.setupCase === 'this') return 'The app starts it with Docker. You only sign Claude in.';
    return 'You run one command there and sign Claude in. The app does the rest.';
  }

  // One of the parts, in words, with its mark. It needs you while the command is still to
  // copy and while Claude is to be signed in; once you've copied the command, the app
  // waits for the container.
  static part(part: (typeof SetupWords.PARTS)[number], state: SetupState): PartWords {
    const finished = state.ended[part] !== undefined;
    const underWay = state.part === part;
    if (part === 'start') {
      const yours = state.setupCase !== 'this' && !state.copied;
      return {
        mark: finished ? 'done' : yours ? 'needs' : 'running',
        title: 'Start the container',
        contents: '',
        achieved: `The container is running on ${SetupWords.placeOf(state)}`,
      };
    }
    if (part === 'connect') {
      return {
        mark: finished ? 'done' : underWay ? 'running' : 'pending',
        title: 'Connect to it',
        contents: "By itself, as soon as it's up",
        achieved: `Connected to ${SetupWords.nameOf(state)}`,
      };
    }
    return {
      mark: finished ? 'done' : !underWay ? 'pending' : state.signIn === 'checking' ? 'running' : 'needs',
      title: 'Sign Claude in',
      contents: 'In your browser',
      achieved: SetupWords.signedIn(),
    };
  }

  // One of the steps the app does by itself, in words for where it has got to.
  static step(step: keyof StepStates, state: SetupState): StepWords {
    const at = state.steps[step];
    const name = SetupWords.nameOf(state);
    if (step === 'docker') return { title: at === 'pending' ? 'Find Docker' : at === 'done' ? 'Docker is running' : 'Looking for Docker', detail: '' };
    if (step === 'download') {
      if (at === 'pending') return { title: 'Download the container', detail: '' };
      if (at === 'done') return { title: 'Downloaded the container', detail: `${PretendSetup.IMAGE_MB} MB` };
      return { title: 'Downloading the container', detail: SetupWords.downloaded(state) };
    }
    if (step === 'launch') return { title: at === 'pending' ? 'Start it' : at === 'done' ? 'Started it' : 'Starting it', detail: '' };
    if (step === 'reach') {
      if (at === 'pending') return { title: 'Reach it', detail: '' };
      return { title: at === 'done' ? `Reached ${name}` : `Connecting to ${name}`, detail: '' };
    }
    if (at === 'pending') return { title: "Check it's the one you started", detail: '' };
    if (at === 'done') return { title: "It's the one you started", detail: 'Its one-time code matched' };
    return { title: "Checking it's the one you started", detail: '' };
  }

  // How much of the container has come.
  static downloaded(state: SetupState) {
    return `${Math.round(state.downloaded * PretendSetup.IMAGE_MB)} of ${PretendSetup.IMAGE_MB} MB`;
  }

  // What the app does while it looks for the container, beside its spinner: that nothing
  // needs pressing once the command has run.
  static looking(state: SetupState) {
    if (!state.address.trim()) return "Give the computer's address, and the app starts looking for it.";
    if (state.overdue) return `Still no answer from ${SetupWords.nameOf(state)}. The app keeps trying.`;
    return "Waiting for the container. The app connects by itself once it's running.";
  }

  // What to check once the app has waited long for an answer.
  static checks(state: SetupState) {
    return [
      'If the command is still running there, give it time.',
      `If it has finished, let port ${state.port} in through that computer's firewall, and check the address.`,
    ];
  }

  // That Claude is signed in in the container, and with which account.
  static signedIn() {
    return `Claude is signed in as ${PretendSetup.ACCOUNT}`;
  }
}
