import type { DemoHealthRun } from '../demoHealthRun.ts';
import type { HealthState } from '../healthWords.ts';
import type { DemoHost } from './DemoHost.ts';

// What an option's section of a host's panel takes: the host, how it's doing (state), the
// run that checks it and puts it right, and what to do when you press Copy, as nothing
// reaches the clipboard from a review.
export interface PanelHealthProps {
  host: DemoHost;
  state: HealthState;
  run: DemoHealthRun;
  onCopy: () => void;
}
