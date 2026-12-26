import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';

// One of the things that are checked of a host, as its page shows it: what it's about (name), and
// what needs it, the app, Claude or everything that runs on the machine (group).
export interface HostCheck {
  name: string;
  group: 'Floqix' | 'Claude' | 'Machine';
  // What came of it, as a step of setting a host up has it: it passed (found), it failed, it
  // wasn't checked (pending), or it's being checked, or put right, now (running).
  state: Extract<SetupStepState, 'found' | 'failed' | 'pending' | 'running'>;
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
