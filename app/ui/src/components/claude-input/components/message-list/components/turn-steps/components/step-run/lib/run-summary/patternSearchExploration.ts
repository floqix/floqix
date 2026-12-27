import { Exploration } from './exploration';

// A search of files' contents for a pattern.
export class PatternSearchExploration extends Exploration {
  words(count: number) {
    return `Searched for ${Exploration.counted(count, 'pattern', 'patterns')}`;
  }
}
