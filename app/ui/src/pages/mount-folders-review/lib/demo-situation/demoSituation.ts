import type { DemoMachine } from '../demo-machine/demoMachine';

// What a demo starts from: a new container on your local machine (NewLocalSituation) or on a remote
// host (NewRemoteSituation), or one that's running already, with Claude at work in it
// (RunningSituation). DemoSituations has one of each.
export abstract class DemoSituation {
  // What it's called, over the demos.
  abstract readonly label: string;
  // What's there to know of it, in a sentence or two, for whoever tries a demo.
  abstract readonly about: string;
  // The machine the container is on.
  abstract readonly machine: DemoMachine;

  // Whether the container is running already, and how many sessions Claude is working in there.
  readonly isRunning: boolean = false;
  readonly workingSessions: number = 0;
}
