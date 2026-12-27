import type { TaskLabel } from './TaskLabel.ts';
import type { Task } from './Task.ts';
import type { TaskAuthor } from './TaskAuthor.ts';
import type { TaskDraft } from './TaskDraft.ts';

// A task as it's saved: its ID and name (see TaskLabel), what its draft had (see
// TaskDraft), and the
// rest of what a Task has. One saved before tasks had a status, a priority and a time they
// were made has none of them.
export interface SavedTask extends TaskDraft, TaskLabel {
  status?: Task['status'];
  priority?: Task['priority'];
  createdAt?: number;
  createdBy?: TaskAuthor;
  changedBy?: TaskAuthor;
  sessionDeleted?: boolean;
}
