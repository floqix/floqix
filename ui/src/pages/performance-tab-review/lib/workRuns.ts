import type { HardwareReading } from '@/pages/performance-tab-review/lib/interfaces/HardwareReading';
import type { WorkRun } from '@/pages/performance-tab-review/lib/interfaces/WorkRun';

// What Claude did over a stretch of readings, for option C's timeline, which draws a run
// of readings with Claude doing the same thing as one block rather than one per reading.
export class WorkRuns {
  // The runs in readings, the first first: each stretch of readings in a row with Claude
  // doing the same kind of thing on the same answer.
  static of(readings: readonly HardwareReading[]): WorkRun[] {
    const runs: WorkRun[] = [];
    for (const [index, reading] of readings.entries()) {
      const last = runs.at(-1);
      if (last && last.kind === reading.kind && last.answer === reading.answer) last.to = index;
      else runs.push({ kind: reading.kind, answer: reading.answer, from: index, to: index });
    }
    return runs;
  }

  // The places of the first and last of readings taken while Claude worked on an answer
  // (answer, its number), or undefined when none was.
  static spanOf(readings: readonly HardwareReading[], answer: number) {
    const from = readings.findIndex((reading) => reading.answer === answer);
    if (from < 0) return undefined;
    return { from, to: readings.findLastIndex((reading) => reading.answer === answer) };
  }
}
