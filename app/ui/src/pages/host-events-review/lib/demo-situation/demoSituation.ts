import type { DemoHost } from '../demo-host/demoHost';

// What a demo starts from: a host of one kind, with its event bus, in one of the states that its
// page can be in. DemoSituations has one of each.
export abstract class DemoSituation {
  // What it's called, over the demos.
  abstract readonly label: string;
  // What's there to know of it, in a sentence or two, for whoever tries a demo.
  abstract readonly about: string;

  // Its host as a demo starts, a new one for each demo.
  abstract newHost(): DemoHost;
}
