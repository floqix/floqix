import type { TaskAuthor } from './TaskAuthor.ts';
import type { TaskDraft } from './TaskDraft.ts';
import type { TaskLabel } from './TaskLabel.ts';

// A task as it's saved (see Task, which has what each field is). One saved before tasks had
// a status, a priority and a time they were made has none of them. Its ID and name are as in
// TaskLabel.
export interface SavedTask extends TaskDraft, TaskLabel {
  status?: string;
  priority?: string;
  createdAt?: number;
  createdBy?: TaskAuthor;
  changedBy?: TaskAuthor;
  sessionDeleted?: boolean;
}
