import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';

// Sums on what things take from the machine (see Load).
export class Loads {
  static readonly NOTHING: Load = { cpu: 0, memory: 0 };

  // What something took so many readings back from the newest (back), or now, from its
  // history, the oldest first.
  static at(history: readonly Load[], back = 0) {
    return history[history.length - 1 - back] ?? Loads.NOTHING;
  }

  // The CPU or the memory (measure) that something took at each reading of its history, or
  // undefined where none of its processes ran, as there was nothing to read.
  static readings(history: readonly Load[], measure: keyof Load) {
    return history.map((load) => (load.memory > 0 ? load[measure] : undefined));
  }

  // The most something took of each over its history.
  static peak(history: readonly Load[]) {
    return history.reduce(Loads.highest, Loads.NOTHING);
  }

  // What several things take between them.
  static sum(loads: readonly Load[]): Load {
    return {
      cpu: loads.reduce((total, load) => total + load.cpu, 0),
      memory: loads.reduce((total, load) => total + load.memory, 0),
    };
  }

  // The most of each that either of two takes.
  static highest(first: Load, second: Load): Load {
    return { cpu: Math.max(first.cpu, second.cpu), memory: Math.max(first.memory, second.memory) };
  }

  // What's left of a load once a part of it is taken away, never under nothing.
  static without(whole: Load, part: Load): Load {
    return { cpu: Math.max(0, whole.cpu - part.cpu), memory: Math.max(0, whole.memory - part.memory) };
  }
}
