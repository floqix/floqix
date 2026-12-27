import type { TaskCustomizations } from './TaskCustomizations.ts';

// What Claude would have in a session that works on a task, as the task's page asks for it
// (see SkillsBridge.forTask): customizations, left out when they can't be read, as while the
// host is offline, or claude can't say.
export interface TaskCustomizationsLookup {
  customizations?: TaskCustomizations;
}
