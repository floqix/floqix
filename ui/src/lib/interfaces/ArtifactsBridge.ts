import type { CommitMessageResult, CommitPage, PreviewPage } from '../bridge.ts';
import type { CommitRequest } from './CommitRequest.ts';
import type { PreviewRequest } from './PreviewRequest.ts';

// What Claude made in a chat, beyond what it reports of it (see CommitRow.main.ts,
// CommitView.main.ts and ArtifactList.main.ts in artifact-list's folder).
export interface ArtifactsBridge {
  // Where a commit Claude made is on the web, as git says now (see CommitRequest and
  // CommitPage).
  commitPage(request: CommitRequest): Promise<CommitPage>;
  // A commit Claude made, as git keeps its whole message (see CommitRequest and
  // CommitMessageResult).
  commitMessage(request: CommitRequest): Promise<CommitMessageResult>;
  // A page Claude made for you to look at, as its file holds it now (see PreviewRequest and
  // PreviewPage).
  previewPage(request: PreviewRequest): Promise<PreviewPage>;
  // Opens such a page in the app the system opens pages with, such as the browser, or one
  // on a host in the browser (see PreviewServer).
  openPreview(request: PreviewRequest): Promise<void>;
}
