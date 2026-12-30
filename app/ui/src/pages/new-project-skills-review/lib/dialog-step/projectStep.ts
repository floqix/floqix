import type { ProjectDraft } from '../projectDraft';
import { DialogStep } from './dialogStep';

// The step that asks for the project's name and folder, titled for where it is.
export class ProjectStep extends DialogStep {
  readonly key = 'project';

  title(draft: ProjectDraft) {
    return draft.host().title;
  }

  description(draft: ProjectDraft) {
    return draft.host().description;
  }
}
