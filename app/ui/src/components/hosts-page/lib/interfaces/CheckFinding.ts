// What came of one of the things that are checked of a host, for its line on the host's page
// (see HostCheck, which adds what it's about).
export interface CheckFinding {
  // What came of it, as a step of setting a host up has it: it passed (found), it failed, it
  // wasn't checked (pending), or it's being checked, or put right, now (running): four of a
  // SetupStepState's.
  state: 'found' | 'failed' | 'pending' | 'running';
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
