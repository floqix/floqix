import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import type { BrowserLinks } from '../browserLinks.ts';
import type { EventLog } from '../event-log/eventLog.ts';
import type { InputOrder } from '../inputOrder.ts';
import type { ClaudeProgram } from '../../../protocol/interfaces/ClaudeProgram.ts';
import type { CopiesToLoad } from '../../../protocol/interfaces/CopiesToLoad.ts';
import type { Exit } from '../../../protocol/interfaces/Exit.ts';
import type { Listener } from '../../interfaces/Listener.ts';
import type { StartInfo } from './StartInfo.ts';

// A process the server knows of: one that runs (child), or one that has ended (exit).
export interface Process extends StartInfo {
  name: string;
  events: EventLog;
  // The claude to run, when the app gave one, as it does on the local machine. It isn't kept
  // on disk, as its environment may hold secrets.
  claude?: ClaudeProgram;
  // The copies in its project's .floqix folder that its claude was started with.
  copies?: CopiesToLoad;
  child?: ChildProcessWithoutNullStreams;
  exit?: Exit;
  // The sequence number of the last input the app gave it, and whether its input has ended.
  // Each is written to it in its turn (inputOrder).
  input: number;
  inputEnded: boolean;
  inputOrder: InputOrder;
  // The pages it opens in a browser, when the app opens them for it.
  links?: BrowserLinks;
  // Where its events go as they come.
  listeners: Set<Listener>;
  // Its promise settles once it has ended, when resolve is called.
  ended: PromiseWithResolvers<void>;
}
