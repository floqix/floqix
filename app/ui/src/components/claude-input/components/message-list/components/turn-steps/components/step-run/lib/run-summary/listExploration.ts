import { Exploration } from './exploration';

// A folder listed.
export class ListExploration extends Exploration {
  words(count: number) {
    return count === 1 ? 'Listed files' : `Listed files ${count} times`;
  }
}
