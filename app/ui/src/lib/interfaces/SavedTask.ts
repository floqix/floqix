import type { NamedTask } from './NamedTask.ts';
import type { TaskContents } from './TaskContents.ts';

// A task as it's saved (see Task, which has what each field is): its ID, and all else it
// has. One saved before tasks had a status, a priority and a time they were made has none of
// them.
export interface SavedTask extends TaskContents, NamedTask {}
