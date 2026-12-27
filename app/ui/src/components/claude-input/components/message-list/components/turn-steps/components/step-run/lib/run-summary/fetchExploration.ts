import { Exploration } from './exploration';

// A web page fetched.
export class FetchExploration extends Exploration {
  words(count: number) {
    return `Fetched ${Exploration.counted(count, 'page', 'pages')}`;
  }
}
