import type { CommitMessageResult, CommitPage } from '../bridge.ts';
import type { CommitRequest } from './CommitRequest.ts';

// What Claude made in a chat, beyond what it reports of it (see CommitRow.main.ts and
// CommitView.main.ts in artifact-list's components/).
export interface ArtifactsBridge {
  // Where a commit Claude made is on the web, as git says now (see CommitRequest and
  // CommitPage).
  commitPage(request: CommitRequest): Promise<CommitPage>;
  // A commit Claude made, as git keeps its whole message (see CommitRequest and
  // CommitMessageResult).
  commitMessage(request: CommitRequest): Promise<CommitMessageResult>;
}
