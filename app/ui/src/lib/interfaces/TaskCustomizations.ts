import type { ProjectCustomizations } from './ProjectCustomizations.ts';
import type { SlashCommand } from './SlashCommand.ts';

// What Claude would have in a session that works on a task, for the task's page (see
// CustomizationStore in src/components/task-editor/lib/customizationStore.ts): every skill
// the task's description can name (skills), wherever it comes from, and what the folder the
// session works in gives Claude, the task's project's (project).
export interface TaskCustomizations {
  skills: SlashCommand[];
  project: ProjectCustomizations;
}
