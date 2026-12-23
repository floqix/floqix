import type { CommitPage } from '../bridge.ts';
import type { CommitRequest } from './CommitRequest.ts';

// What Claude made in a chat, beyond what it reports of it (see CommitRow.main.ts in
// artifact-list's components/commit-row/).
export interface ArtifactsBridge {
  // Where a commit Claude made is on the web, as git says now (see CommitRequest and
  // CommitPage).
  commitPage(request: CommitRequest): Promise<CommitPage>;
}
