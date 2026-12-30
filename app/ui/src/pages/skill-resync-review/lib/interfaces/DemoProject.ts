import type { DemoHost } from './DemoHost';

// A project in the demos, by its name, and where it is.
export interface DemoProject {
  name: string;
  host: DemoHost;
}
