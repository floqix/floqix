import { Exploration } from './exploration';

// A search of the web.
export class WebSearchExploration extends Exploration {
  words(count: number) {
    return count === 1 ? 'Searched the web' : `Searched the web ${count} times`;
  }
}
