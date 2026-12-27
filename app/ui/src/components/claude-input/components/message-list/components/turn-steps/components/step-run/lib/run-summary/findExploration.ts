import { Exploration } from './exploration';

// A search for files with no pattern to show.
export class FindExploration extends Exploration {
  words(count: number) {
    return count === 1 ? 'Found files' : `Found files ${count} times`;
  }
}
