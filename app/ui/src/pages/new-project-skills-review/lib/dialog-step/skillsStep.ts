import { PickWords } from '../pickWords';
import type { ProjectDraft } from '../projectDraft';
import { DialogStep } from './dialogStep';

// The step that asks which skills the project has, titled for the project.
export class SkillsStep extends DialogStep {
  readonly key = 'skills';

  title(draft: ProjectDraft) {
    return `Skills for ${draft.name().trim()}`;
  }

  description() {
    return PickWords.about(true);
  }
}
