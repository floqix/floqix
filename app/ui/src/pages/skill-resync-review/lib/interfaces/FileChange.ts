import type { ProposedChange } from '@/lib/bridge';

// What a resync would do to one file of a project's copy of a skill: the change itself, as
// ProposedDiff draws one, and what it does to the file, in a word (kind).
export interface FileChange {
  kind: string;
  change: ProposedChange;
}
