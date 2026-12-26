import type { HostInput } from '../hostInputs.main.ts';

// How far the app has got with a claude on a host (see HostClaudeCli), kept for the app to
// take claude up when it opens again: the process's name on the host (process), the sequence
// number of the last of its events the app has (seq), how many inputs the app has made
// (inputs), and those the host hasn't confirmed (unconfirmed).
export interface HostClaudeProgress {
  process: string;
  seq: number;
  inputs: number;
  unconfirmed: HostInput[];
}
