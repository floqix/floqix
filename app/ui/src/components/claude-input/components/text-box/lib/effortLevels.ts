// Its imports come by their path rather than through @/, and with their extension, so
// the tests beside this file, which Node runs, can load it.
import type { EffortLevel } from './interfaces/EffortLevel.ts';

// The effort levels Claude can work at, for the effort picker under the text box (see
// EffortPicker): their names, what each is for, and which one a model works at when the
// one picked isn't one it has.
export class EffortLevels {
  // Every level, low to high, by the names claude's --effort takes, each with its name as
  // Claude Code's own UI gives it and what it's for.
  static readonly ALL: EffortLevel[] = [
    { value: 'low', name: 'Low', description: 'Quickest, for simple tasks' },
    { value: 'medium', name: 'Medium', description: "Balanced, and the current models' own default" },
    { value: 'high', name: 'High', description: 'Thinks longer, for tricky work' },
    { value: 'xhigh', name: 'Extra high', description: 'For long, demanding coding work' },
    { value: 'max', name: 'Max', description: 'Far more tokens and time, for the hardest tasks' },
  ];

  // What the amber triangle beside Max says of it, as the effort picker shows it.
  static readonly MAX_WARNING = 'Max effort can use far more tokens and take much longer to answer. Keep it for the hardest tasks.';

  // The levels named in levels, as a model lists them, low to high, leaving out any that
  // isn't one of ours.
  static of(levels: string[]) {
    return EffortLevels.ALL.filter((level) => levels.includes(level.value));
  }

  // The level with the name value, or one named value, for a level that isn't one of ours.
  static named(value: string): EffortLevel {
    return EffortLevels.ALL.find((level) => level.value === value) ?? { value, name: value, description: '' };
  }

  // The level a model that has levels works at when wanted is the level asked for: wanted
  // itself when it's one of them, or else the highest of them below it, as Claude Code
  // falls back; undefined when none is.
  static fallback(levels: string[], wanted: string) {
    const upTo = EffortLevels.ALL.slice(0, EffortLevels.ALL.findIndex((level) => level.value === wanted) + 1);
    return upTo.findLast((level) => levels.includes(level.value));
  }
}
