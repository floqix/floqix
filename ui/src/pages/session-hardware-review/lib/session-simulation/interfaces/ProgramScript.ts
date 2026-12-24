import type { ProcessScript } from './ProcessScript.ts';

// A program a simulated session runs: what it's for (name), its command line (line), its
// processes, and how busy it keeps them (rhythm):
// - 'full': it climbs to all it takes in a few seconds and stays there, as a test run does
// - 'spikes': next to nothing, but for a few seconds now and then, as a dev server does
// - 'steady': the same all along, as what's left running does
export interface ProgramScript {
  name: string;
  line: string;
  rhythm: 'full' | 'spikes' | 'steady';
  processes: ProcessScript[];
}
