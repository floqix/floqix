import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import type { EventLog } from '../eventLog.ts';
import type { Exit } from './Exit.ts';
import type { Listener } from './Listener.ts';
import type { StartInfo } from './StartInfo.ts';

// A process the server knows of: one that runs (child), or one that has ended (exit).
export interface Process extends StartInfo {
  name: string;
  events: EventLog;
  child?: ChildProcessWithoutNullStreams;
  exit?: Exit;
  // The number of the last input written to it, and whether its input has ended.
  input: number;
  inputEnded: boolean;
  // Where its events go as they come.
  listeners: Set<Listener>;
  // Settles once it has ended.
  ended: Promise<void>;
  setEnded: () => void;
}
