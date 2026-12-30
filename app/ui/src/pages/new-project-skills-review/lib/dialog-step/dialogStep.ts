import type { ProjectDraft } from '../projectDraft';

// A step of New project while it's a dialog, with what the dialog is titled on it and the line under
// that: where the project's sessions run (WhereStep), its name and folder (ProjectStep), both as they
// are now, and in the option that has it, its skills (SkillsStep). DialogSteps has one of each.
export abstract class DialogStep {
  // What tells it from the others.
  abstract readonly key: string;
  abstract title(draft: ProjectDraft): string;
  abstract description(draft: ProjectDraft): string;
}
