import type { HostSetupView } from '@/components/host-setup-steps/lib/HostSetupView';
import { RemoteSteps } from '@/components/host-setup-steps/lib/remoteSteps';
import { StartSteps } from '@/components/local-setup-steps/lib/startSteps';
import type { LocalSetupState, RemoteSetupState, SignInState } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ContainerImage } from '@/lib/containerImage';
import { HostLine } from '@/lib/hostLine';
import { InstallSteps } from '@/lib/installSteps';
import type { SetupStep } from '@/lib/interfaces/SetupStep';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';
import type { DemoMachine } from '../demo-machine/demoMachine';
import type { DemoSituation } from '../demo-situation/demoSituation';
import type { FolderMount } from '../folder-mounts/folderMount';
import { FolderMounts } from '../folder-mounts/folderMounts';
import type { DemoContainerOptions } from '../interfaces/DemoContainerOptions';
import { DemoClock } from './demoClock';
import { FolderChoices } from './folderChoices';

// The container that a demo sets up on its machine, as the app would, but made up: no Docker runs,
// and nothing leaves the page. It starts where its situation has it (see DemoSituation), and goes on
// by itself from the moment you use the demo (begin).
//
// Docker mounts folders only as it creates a container, so what counts is which ones you have chosen
// (folders) by then. On your local machine, the image goes on downloading while you choose, and the
// container is created once it's there and every folder is one that can be mounted. Folders you
// choose after that recreate it: by itself while Claude isn't working there, and otherwise once you
// ask for it (start), as that stops those sessions. An option may have you ask each time
// (startsOnRequest). On a remote host, the command that you run there creates it with the folders it
// names (runCommand).
export class DemoContainer {
  // The container's image, as big as it is, how much of it has come as a demo starts, and how
  // much more comes each time.
  private static readonly IMAGE_BYTES = 130_000_000;
  private static readonly COME_BYTES = 12_000_000;
  private static readonly MORE_BYTES = 2_000_000;
  private static readonly MORE_MS = 200;

  // How long the rest takes, in ms: recreating it as long as it took with Docker when tried.
  private static readonly EXTRACT_MS = 900;
  private static readonly CREATE_MS = 1100;
  private static readonly RECREATE_MS = 1900;
  private static readonly PAIR_MS = 1500;
  private static readonly SIGN_IN_MS = 1300;

  // Installing Claude Code in it, a state of its sign-in for each part, and how long it takes.
  private static readonly INSTALL: readonly { state: SignInState; ms: number }[] = [
    { state: { step: 'checking' }, ms: 600 },
    { state: { step: 'installing', stage: 'installer' }, ms: 700 },
    { state: { step: 'installing', stage: 'claude-code' }, ms: 1600 },
    { state: { step: 'installing', stage: 'set-up' }, ms: 600 },
  ];

  private static readonly SIGNED_IN: SignInState = { step: 'signed-in', account: 'you@example.com' };

  readonly machine: DemoMachine;
  readonly folders: FolderChoices;

  private readonly changes = new ChangeNotifier();
  private readonly clock = new DemoClock();
  // Where the app has got to with it on your local machine, or on a remote host.
  private localSetup?: LocalSetupState;
  private remoteSetup?: RemoteSetupState;
  private signIn?: SignInState;
  private sawInstall = false;
  // Whether the app has connected to it at least once.
  private reached = false;
  // Whether its image has come, so that it can be created.
  private hasImage = false;
  // The folders it was created with, once it has been.
  private created?: FolderMounts;
  private recreating = false;
  // Whether each time it's created waits for you to ask, and whether you have.
  private startsOnRequest: boolean;
  private requested = false;
  private workingSessions: number;
  // What the command has printed in the remote host's terminal.
  private printed: readonly string[] = [];
  // Whether the command shows in the demo, for you to run it there.
  private showsCommand = false;

  constructor(situation: DemoSituation, { startsOnRequest = false, isSetUp = false }: DemoContainerOptions = {}) {
    this.machine = situation.machine;
    this.folders = new FolderChoices(situation.machine, () => this.goOn());
    this.startsOnRequest = startsOnRequest;
    this.workingSessions = situation.workingSessions;
    if (situation.isRunning || isSetUp) this.beSetUp();
    else if (this.machine.isLocal) this.download(DemoContainer.COME_BYTES);
    else this.remoteSetup = { step: 'look', found: 'port-closed' };
  }

  // Has the component that calls it drawn again each time container changes.
  static useChanges(container: DemoContainer) {
    ChangeNotifier.useChanges(container.changes);
  }

  // Goes on by itself from now on, as you've used the demo.
  readonly begin = () => {
    if (this.clock.isStarted()) return;
    this.clock.start();
    this.changes.notify();
  };

  // Whether you've used the demo.
  isUsed() {
    return this.clock.isStarted();
  }

  stop() {
    this.clock.stop();
    this.folders.stop();
  }

  // Has it created or recreated only when you ask for it, from now on, or by itself.
  waitForRequests(waits: boolean) {
    this.startsOnRequest = waits;
    this.goOn();
  }

  // Creates it with the folders you've chosen, or recreates it, as you ask.
  readonly start = () => {
    this.requested = true;
    this.goOn();
  };

  // Leaves it with the folders it has.
  readonly leaveAsItIs = () => {
    this.folders.goBackTo(this.mounted());
  };

  // Runs the app's command in the remote host's terminal. Where a folder isn't there, Docker refuses
  // the whole command, so nothing changes.
  readonly runCommand = () => {
    const missing = this.folders.mounts().all().find((mount) => !this.machine.folderAt(mount.source));
    if (missing) {
      this.printed = [
        `docker: Error response from daemon: invalid mount config for type "bind": bind source path does not exist: ${missing.source.trim()}`,
        "Run 'docker run --help' for more information",
      ];
      this.changes.notify();
      return;
    }
    const isThere = this.created !== undefined;
    this.printed = [
      isThere ? `Recreating the floqix container from ${ContainerImage.NAME}, with the volumes it had…` : `Starting the floqix container, from ${ContainerImage.NAME}…`,
      'The floqix container is ready. The app connects to the Floqix server on port 2222 by itself, at the address you gave it.',
    ];
    this.createWithChosen();
    this.remoteSetup = { step: 'pair' };
    this.clock.after(DemoContainer.PAIR_MS, () => this.connect());
    this.changes.notify();
  };

  // Takes whether the command shows now.
  showCommand(shows: boolean) {
    this.showsCommand = shows;
    this.changes.notify();
  }

  // Whether you can run the command there: it shows, with every folder you have chosen.
  canRunCommand() {
    return this.showsCommand && this.folders.areFinished();
  }

  // What the command has printed there, line by line.
  terminalLines() {
    return this.printed;
  }

  // Signs Claude in there, through a browser that answers by itself.
  readonly signInWithBrowser = () => {
    this.signIn = { step: 'browser' };
    this.clock.after(DemoContainer.SIGN_IN_MS, () => {
      this.signIn = DemoContainer.SIGNED_IN;
      this.changes.notify();
    });
    this.changes.notify();
  };

  // It, as the app's steps take a host they set up.
  view(): HostSetupView {
    return {
      kind: 'container',
      address: this.machine.address,
      port: String(HostLine.DEFAULT_PORT),
      overdue: false,
      ...(this.localSetup && { localSetup: this.localSetup }),
      ...(this.remoteSetup && { remoteSetup: this.remoteSetup }),
    };
  }

  // The steps that get it running, as the app has them, with what its folders add to them.
  steps(): SetupStep[] {
    const steps = this.localSetup ? StartSteps.of(this.localSetup) : RemoteSteps.of(this.view());
    const last = steps.at(-1);
    return last ? [...steps.slice(0, -1), this.withFolders(last)] : steps;
  }

  installSteps() {
    return InstallSteps.of(this.sawInstall, this.signIn);
  }

  signInState() {
    return this.signIn;
  }

  // Whether the app has connected to it, which it loses while the container is recreated.
  isConnected() {
    return this.localSetup?.step === 'connected' || this.remoteSetup?.step === 'connected';
  }

  // Whether the app has connected to it before, so that Claude Code can go in it.
  wasReached() {
    return this.reached;
  }

  hasClaudeCode() {
    return this.signIn !== undefined && !DemoContainer.INSTALL.some(({ state }) => state.step === this.signIn?.step);
  }

  isSignedIn() {
    return this.signIn?.step === 'signed-in';
  }

  // The folders it has mounted.
  mounted() {
    return this.created ?? new FolderMounts();
  }

  // Whether it has been created.
  isThere() {
    return this.created !== undefined;
  }

  // Whether you've chosen other folders than it has, each of which can be mounted, so that it takes
  // recreating.
  isBehind() {
    return this.created !== undefined && this.folders.areFinished() && !this.folders.mounts().areSameAs(this.created);
  }

  // Whether it's waiting for you to say that it can be created or recreated.
  asksToStart() {
    return this.machine.isLocal && this.asksFirst() && !this.requested && this.folders.areFinished() && (this.isBehind() || !this.isThere());
  }

  // Whether you've asked for it to be created, and it will be once its image is there.
  isRequested() {
    return this.requested;
  }

  // How many sessions Claude is working in there, which recreating it stops.
  sessionsAtWork() {
    return this.workingSessions;
  }

  // Whether Claude can read mount, which it has, but not change it, as its files are another user's.
  cannotChange(mount: FolderMount) {
    if (mount.readOnly || !this.isConnected() || !this.machine.folderAt(mount.source)?.isAnotherUsers) return false;
    return this.mounted().options().includes(mount.option());
  }

  // Goes on with what can be done by now: creates it, or recreates it with the folders you've
  // chosen since.
  private goOn() {
    const mayStart = this.machine.isLocal && this.folders.areFinished() && (this.requested || !this.asksFirst());
    if (mayStart && !this.isThere() && this.hasImage) this.create(DemoContainer.CREATE_MS);
    if (mayStart && this.isBehind() && this.isConnected()) this.create(DemoContainer.RECREATE_MS);
    this.changes.notify();
  }

  private asksFirst() {
    return this.startsOnRequest || this.workingSessions > 0;
  }

  // Creates it on your local machine with the folders you've chosen, in ms.
  private create(ms: number) {
    this.recreating = this.isThere();
    this.createWithChosen();
    this.localSetup = { ...this.localSetup, step: 'start' };
    this.clock.after(ms, () => this.connect());
  }

  // What's installing in it stops, and starts again once it's back.
  private createWithChosen() {
    this.created = this.folders.mounts();
    if (!this.hasClaudeCode()) {
      this.signIn = undefined;
      this.sawInstall = false;
    }
    this.requested = false;
    this.workingSessions = 0;
  }

  // The app has connected to it. Claude Code and its sign-in are in a volume, so they come through
  // recreating it, but for an install or a sign-in that was under way.
  private connect() {
    this.recreating = false;
    this.reached = true;
    if (this.localSetup) this.localSetup = { ...this.localSetup, step: 'connected', reach: this.machine.address };
    else this.remoteSetup = { step: 'connected', reach: this.machine.address };
    if (!this.hasClaudeCode()) this.install(DemoContainer.INSTALL);
    else if (!this.isSignedIn()) this.signIn = { step: 'signed-out' };
    this.goOn();
  }

  // Goes through what's left of installing Claude Code (stages).
  private install(stages: typeof DemoContainer.INSTALL) {
    const [now, ...rest] = stages;
    this.signIn = now?.state ?? { step: 'signed-out' };
    if (this.signIn.step === 'installing') this.sawInstall = true;
    if (now) this.clock.after(now.ms, () => this.install(rest));
    this.changes.notify();
  }

  private download(received: number) {
    const size = DemoContainer.IMAGE_BYTES;
    if (received < size) {
      this.localSetup = { step: 'download', received, size };
      this.clock.after(DemoContainer.MORE_MS, () => this.download(received + DemoContainer.MORE_BYTES));
    } else {
      this.localSetup = { step: 'extract', size };
      this.clock.after(DemoContainer.EXTRACT_MS, () => this.takeImage());
    }
    this.changes.notify();
  }

  private takeImage() {
    this.hasImage = true;
    this.goOn();
  }

  // As it is once it has been set up: running, without any folder, and with Claude signed in.
  private beSetUp() {
    this.created = new FolderMounts();
    this.reached = true;
    this.hasImage = true;
    this.signIn = DemoContainer.SIGNED_IN;
    if (this.machine.isLocal) this.localSetup = { step: 'connected', reach: this.machine.address };
    else this.remoteSetup = { step: 'connected', reach: this.machine.address };
  }

  // step, the last of those that get it running, as its folders have it: creating it waits for the
  // one you're adding, or has to be done again on a remote host, and once it runs, it says how many
  // it has.
  private withFolders(step: SetupStep): SetupStep {
    const inWords = this.mounted().inWords();
    if (this.localSetup?.step === 'start' && this.recreating) return { ...step, title: 'Recreating the container' };
    if (this.isConnected() && !this.machine.isLocal && this.isBehind()) {
      return {
        id: step.id,
        state: SetupStepStates.NEEDS_INPUT,
        title: `Run the command again on ${this.machine.address}`,
        fix: "It recreates the container with the folders you've picked.",
      };
    }
    if (this.isConnected() && this.mounted().all().length > 0) return { ...step, detail: `${inWords} mounted` };
    if (this.localSetup && this.hasImage && !this.isThere() && !this.folders.areFinished()) {
      return {
        id: step.id,
        state: SetupStepStates.NEEDS_INPUT,
        title: "Waiting for the folder you're adding",
        fix: "The container starts once you've finished adding it, or removed it.",
      };
    }
    return step;
  }
}
