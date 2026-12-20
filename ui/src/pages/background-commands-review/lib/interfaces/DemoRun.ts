import type { DemoCommand } from './DemoCommand.ts';
import type { DemoAgent } from './DemoAgent.ts';

// What a demo shows now (see BackgroundDemo.useBackgroundDemo): when its script started
// (a Date.now() time) and how far into it the demo is (at, in ms); the commands that have
// started, the first started first; the subagent at work beside them; stop, which stops
// the command with that ID; and startOver, which takes the demo back to its start.
export interface DemoRun {
  startedAt: number;
  at: number;
  commands: DemoCommand[];
  agent: DemoAgent;
  stop: (id: string) => void;
  startOver: () => void;
}
