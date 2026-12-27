import type { TaskAuthor } from './TaskAuthor.ts';
import type { TaskDraft } from './TaskDraft.ts';

// All a task has but its ID (see Task): what its draft had (see TaskDraft), with where it
// stands (status), how much it matters (priority), when it was created (createdAt), who
// created and last changed it (createdBy, changedBy), and whether its session was deleted
// (sessionDeleted). A change to a task is a Partial of this, as its ID never changes.
export interface TaskDetails extends TaskDraft {
  status: 'none' | 'todo' | 'doing' | 'blocked' | 'input' | 'review' | 'done';
  priority: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  createdAt: number;
  createdBy?: TaskAuthor;
  changedBy?: TaskAuthor;
  sessionDeleted?: boolean;
}
