import type { ContextReading } from '../../../../../../lib/bridge.ts';

// What the map says of the conversation, at its root: its title (the first message you
// sent), whether Claude is working on it, and how full its context window is.
export interface MapSession {
  title: string;
  working: boolean;
  context: ContextReading | undefined;
}
