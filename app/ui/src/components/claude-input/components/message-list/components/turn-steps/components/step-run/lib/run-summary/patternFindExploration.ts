import { Exploration } from './exploration';

// A search for files whose names match a pattern.
export class PatternFindExploration extends Exploration {
  words(count: number) {
    return `Found files matching ${Exploration.counted(count, 'pattern', 'patterns')}`;
  }
}
