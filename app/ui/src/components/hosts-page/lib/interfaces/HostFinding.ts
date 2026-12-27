import type { SetupStepState } from '../../../../lib/setup-step-state/setupStepState.ts';

// What came of one of the things that are checked of a host (see HostCheck), as a step of
// setting a host up has it (state): it passed (found), it failed, it wasn't checked (pending),
// or it's being checked, or put right, now (running), and never done or needs input, which
// only setting a host up has (see SetupStepStates).
export interface HostFinding {
  state: SetupStepState;
  // The same in words, with what was found, such as how much of the disk is free.
  result: string;
  // How much is free of what it measures, and how much there is, in bytes.
  room?: { free: number; total: number };
  // Of one that failed: why, in the words of what ran into it, such as ssh's; what to do about
  // it; and whether Reconnect does it.
  why?: string;
  help?: string;
  reconnects?: boolean;
}
