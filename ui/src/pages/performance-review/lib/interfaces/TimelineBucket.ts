import type { Interaction } from '../../../../lib/interfaces/Interaction.ts';

// Ten seconds of option D's timeline (see KeyTimeline): when they start and end (from and
// to, performance.now() times), the slowest key pressed in them that took 16 ms or more,
// if one did (slowest), the time that went on frames over 50 ms in them (frameMs), and
// the app's share of the computer's CPU over them, in percent (cpu).
export interface TimelineBucket {
  from: number;
  to: number;
  slowest: Interaction | undefined;
  frameMs: number;
  cpu: number;
}
