import type { DemoRun } from '../demo-run/demoRun.ts';

// What each thing that a scene puts on screen is given: the demo as it plays (run), to read where it
// has got to, and to tell it what you did, such as select Restart to update.
export interface SceneProps {
  run: DemoRun;
}
