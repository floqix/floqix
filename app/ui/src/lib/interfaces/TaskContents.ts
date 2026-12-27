import type { ClaudeTaskFields } from './ClaudeTaskFields.ts';
import type { TaskAuthor } from './TaskAuthor.ts';
import type { TaskDraft } from './TaskDraft.ts';

// All that a saved task has but its ID (see SavedTask, and Task, which has what each field
// is): what a change to a task may change of it, each of them for a change to them alone.
export interface TaskContents extends TaskDraft, ClaudeTaskFields {
  status?: string;
  createdAt?: number;
  createdBy?: TaskAuthor;
  changedBy?: TaskAuthor;
  sessionDeleted?: boolean;
}
