import type { RunEvent } from './RunEvent.ts';

// Whether the tab's claude has work under way, each time that changes, and for a chat
// taking up its runs: a turn, a command or subagent that works on in the background, or
// the end of one that it has still to tell Claude of, which it starts a turn for at once.
// As the user asked, the tab counts as at work until none is left, so it isn't done while
// anything works on in the background, unless Claude's latest answer is an error, which
// shows at once (see WorkReport).
export interface BusyRunEvent extends RunEvent {
  type: 'busy';
  busy: boolean;
}
