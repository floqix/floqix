import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { BandTone } from '../bandTones';

// A band of option B's graph, and its row under it: what tells it apart (key), what takes
// that share (name), with a few words on it (detail), in the mono font when it's a command
// (command), what it took at each reading kept, the oldest first (history), its colour
// (tone), and whether the graph can split it further (opens).
export interface Band {
  key: string;
  name: string;
  detail: string;
  command?: string;
  history: readonly Load[];
  tone: BandTone;
  opens: boolean;
}
