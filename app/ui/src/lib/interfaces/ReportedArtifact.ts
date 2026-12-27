import type { Artifact } from './Artifact.ts';

// An artifact as the chat keeps it (see ChatArtifacts in claude-input/lib/): what Claude
// reported of it, and when it first did (reportedAt, a Date.now() time), which is when
// Claude made it; and for a preview it has reported again since, when it last did
// (editedAt), as that's when its page last changed. A preview saved before the app kept
// both has only the last, as its reportedAt.
export interface ReportedArtifact extends Artifact {
  reportedAt: number;
  editedAt?: number;
}
