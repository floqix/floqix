import { Exploration } from './exploration';

// A file read.
export class ReadExploration extends Exploration {
  words(count: number) {
    return `Read ${Exploration.counted(count, 'file', 'files')}`;
  }
}
