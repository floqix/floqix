import { useEffect, useState, useSyncExternalStore } from 'react';
import type { SetupCase, SetupPart, SetupState } from './interfaces/SetupState';
import type { StepStates } from './interfaces/StepStates';
import type { TerminalLine } from './interfaces/TerminalLine';

// A stand-in for setting up the app's container, for the demos: it plays what the app
// would find and do, and what you'd do outside it, in the other computer's terminal and in
// your browser, with waits shorter than real ones. It runs no command, reaches no computer
// and signs in nowhere.
export class PretendSetup {
  // The address the demos start with, as a computer on a home network has.
  static readonly ADDRESS = '192.168.1.20';

  // The account the pretend browser signs in with.
  static readonly ACCOUNT = 'you@example.com';

  // The project the demos make in the container.
  static readonly PROJECT = 'blog';

  // How big the container's image is to download, in MB, as GitHub publishes it for a
  // 64-bit Intel or AMD computer.
  static readonly IMAGE_MB = 296;

  private static readonly NONE_DONE: StepStates = { docker: 'pending', download: 'pending', launch: 'pending', reach: 'pending', verify: 'pending' };
  private static readonly ALL_DONE: StepStates = { docker: 'done', download: 'done', launch: 'done', reach: 'done', verify: 'done' };

  private now = PretendSetup.startOf('other');
  private readonly listeners = new Set<() => void>();
  private timers: number[] = [];
  private begun = false;

  // The setup of the demo that calls it, made once for it, which is drawn again as the
  // setup moves on. It starts to move once it has begun (see begin).
  static usePretendSetup() {
    const [setup] = useState(() => new PretendSetup());
    useSyncExternalStore(setup.subscribe, setup.state);
    useEffect(() => setup.halt, [setup]);
    return setup;
  }

  readonly state = () => this.now;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Starts the clock, the first time the demo is seen.
  readonly begin = () => {
    if (this.begun) return;
    this.begun = true;
    this.play(this.now.setupCase);
  };

  // Plays a case from its start.
  readonly play = (setupCase: SetupCase) => {
    this.halt();
    this.begun = true;
    this.change(PretendSetup.startOf(setupCase));
    if (setupCase === 'this') this.startHere();
    else if (setupCase !== 'signed-out') this.look();
  };

  // Stops whatever is still to come.
  readonly halt = () => {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers = [];
  };

  // The address was changed, so the app starts over with the computer there, however far
  // it had got with the one before.
  readonly changeAddress = (address: string) => {
    this.halt();
    this.change({ ...PretendSetup.startOf(this.now.setupCase), address, port: this.now.port, copied: this.now.copied });
    if (address.trim()) this.look();
  };

  readonly changePort = (port: string) => {
    this.change({ port });
  };

  // You copied the command, to run on the other computer.
  readonly commandCopied = () => {
    this.change({ copied: true });
  };

  // You ran the command on the other computer: it downloads the container and starts it,
  // and the app finds it there, unless the computer's firewall keeps the port shut.
  readonly runCommand = () => {
    if (this.now.command !== 'ready') return;
    this.change({ copied: true, command: 'running', terminal: [{ kind: 'command', text: 'echo 3f9a2b5c… | sudo docker run …' }] });
    this.printLater(400, 'latest: Pulling from floqix/floqix');
    this.printLater(2400, 'Status: Downloaded newer image for ghcr.io/floqix/floqix:latest');
    this.printLater(2700, 'Starting the floqix container, from ghcr.io/floqix/floqix…');
    this.printLater(3700, `The floqix container is ready, with its SSH server on port ${this.now.port}.`);
    this.later(3700, () => this.change({ command: 'finished' }));
    if (this.now.portOpen) this.later(4300, this.findContainer);
    else this.later(6500, () => this.change({ overdue: true }));
  };

  // You let the port in through the other computer's firewall, and the app, which is still
  // looking, finds the container.
  readonly letPortIn = () => {
    if (this.now.portOpen) return;
    this.halt();
    this.change({ portOpen: true, terminal: [...this.now.terminal, { kind: 'command', text: `sudo ufw allow ${this.now.port}/tcp` }] });
    this.printLater(300, 'Rule added');
    this.later(1000, this.findContainer);
  };

  // Sign in with your browser, which opens on Claude's page.
  readonly openBrowser = () => {
    this.change({ signIn: 'browser', browser: 'asking' });
  };

  // Use a code instead: the same page, which then shows a code to paste in the app.
  readonly openForCode = () => {
    this.change({ signIn: 'code', browser: 'asking' });
  };

  // You agreed to the sign-in on Claude's page in your browser.
  readonly authorize = () => {
    if (this.now.browser !== 'asking') return;
    if (this.now.signIn === 'code') {
      this.change({ browser: 'code' });
      return;
    }
    this.change({ browser: 'finished' });
    this.later(500, this.checkSignIn);
  };

  // You gave the app the code your browser showed.
  readonly submitCode = () => {
    this.change({ browser: 'finished' });
    this.checkSignIn();
  };

  // A setup as each case starts it: waiting on the other computer, or, in a chat that
  // finds Claude signed out, with the container long since set up.
  private static startOf(setupCase: SetupCase): SetupState {
    const signedOut = setupCase === 'signed-out';
    const part: SetupPart = signedOut ? 'sign-in' : 'start';
    return {
      setupCase,
      address: PretendSetup.ADDRESS,
      port: '2222',
      part,
      began: { [part]: performance.now() },
      ended: {},
      found: signedOut ? 'container' : 'looking',
      copied: false,
      overdue: false,
      steps: signedOut ? PretendSetup.ALL_DONE : PretendSetup.NONE_DONE,
      downloaded: 0,
      signIn: 'needed',
      command: 'ready',
      terminal: [],
      portOpen: setupCase !== 'silent',
      browser: 'closed',
    };
  }

  // The app looks for the other computer, and finds that it's on but has nothing on the
  // port yet, or in the silent case, that nothing answers.
  private look() {
    if (this.now.portOpen) this.later(900, () => this.change({ found: 'computer' }));
    else this.later(2200, () => this.change({ found: 'nothing' }));
  }

  // On this computer, the app finds Docker, downloads the container and starts it by
  // itself.
  private startHere() {
    const downloadFrom = 700;
    const downloadTo = 5300;
    this.step('docker', 'running');
    this.later(downloadFrom, () => {
      this.step('docker', 'done');
      this.step('download', 'running');
    });
    for (let at = downloadFrom; at <= downloadTo; at += 100) {
      this.later(at, () => this.change({ downloaded: (at - downloadFrom) / (downloadTo - downloadFrom) }));
    }
    this.later(downloadTo, () => {
      this.step('download', 'done');
      this.step('launch', 'running');
    });
    this.later(downloadTo + 900, () => {
      this.step('launch', 'done');
      this.findContainer();
    });
  }

  // The container answers: the app connects to it, checks it's the one its command
  // started, and goes on to Claude's sign-in.
  private readonly findContainer = () => {
    this.change({ found: 'container', overdue: false });
    this.enter('connect');
    this.step('reach', 'running');
    this.later(600, () => {
      this.step('reach', 'done');
      this.step('verify', 'running');
    });
    this.later(1500, () => {
      this.step('verify', 'done');
      this.enter('sign-in');
    });
  };

  // The app asks the container whether Claude is signed in now, and it is.
  private readonly checkSignIn = () => {
    this.change({ signIn: 'checking' });
    this.later(700, () => {
      this.change({ signIn: 'done' });
      this.enter('ready');
    });
  };

  private step(step: keyof StepStates, state: StepStates[keyof StepStates]) {
    this.change({ steps: { ...this.now.steps, [step]: state } });
  }

  // Goes on to a part, ending the one before it.
  private enter(part: SetupPart) {
    const at = performance.now();
    this.change({ part, began: { ...this.now.began, [part]: at }, ended: { ...this.now.ended, [this.now.part]: at } });
  }

  private printLater(after: number, text: string) {
    const line: TerminalLine = { kind: 'output', text };
    this.later(after, () => this.change({ terminal: [...this.now.terminal, line] }));
  }

  private later(after: number, act: () => void) {
    this.timers.push(window.setTimeout(act, after));
  }

  private change(changes: Partial<SetupState>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
