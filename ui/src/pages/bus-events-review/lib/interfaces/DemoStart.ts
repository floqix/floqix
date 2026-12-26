import type { BusItem } from '../demoBus';
import type { DemoHost } from './DemoHost';

// What a demo starts from: its hosts, what the app has kept of their events, the oldest first,
// and how many were published since when (a Date.now() time), which is more than it keeps once
// there are too many.
export interface DemoStart {
  hosts: DemoHost[];
  items: BusItem[];
  since: number;
  published: number;
}
