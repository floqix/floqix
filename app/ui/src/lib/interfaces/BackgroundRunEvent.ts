import type { RunEvent } from './RunEvent.ts';
import type { ToolStep } from './ToolStep.ts';

// A subagent or command in the background of an answer the chat has had, which works on
// after it: its call as claude says of it now (call), each time that changes until it has
// ended, the last time as it ended, or as stopped when claude ends; and for a chat taking
// up its runs (see 'claude:replay-runs'), each still at work.
export interface BackgroundRunEvent extends RunEvent {
  type: 'background';
  call: ToolStep;
}
