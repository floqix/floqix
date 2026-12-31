import type { ProjectCopy } from '../../components/skills-page/lib/project-copies/interfaces/ProjectCopy.ts';
import { CopyState } from './copyState.ts';

// A copy that couldn't be made, with why (its problem), in a sentence of its own that its label
// leads up to, as in "Couldn't sync: The disk is full."
export abstract class ProblemCopyState extends CopyState {
  override readonly separator = ': ';

  override reason({ problem = '' }: ProjectCopy) {
    return problem;
  }

  override note(copy: ProjectCopy) {
    return this.reason(copy);
  }
}
