import { Exploration } from './exploration';

// A search of files' contents with no pattern to show.
export class SearchExploration extends Exploration {
  words(count: number) {
    return count === 1 ? 'Searched files' : `Searched files ${count} times`;
  }
}
