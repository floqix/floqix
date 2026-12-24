import type { CommitMessageResult, CommitPage, PreviewPage } from '../bridge.ts';
import type { CommitRequest } from './CommitRequest.ts';

// What Claude made in a chat, beyond what it reports of it (see CommitRow.main.ts,
// CommitView.main.ts and ArtifactList.main.ts in artifact-list's folder).
export interface ArtifactsBridge {
  // Where a commit Claude made is on the web, as git says now (see CommitRequest and
  // CommitPage).
  commitPage(request: CommitRequest): Promise<CommitPage>;
  // A commit Claude made, as git keeps its whole message (see CommitRequest and
  // CommitMessageResult).
  commitMessage(request: CommitRequest): Promise<CommitMessageResult>;
  // A page Claude made for you to look at, as its file (file, an absolute path) holds it
  // now (see PreviewPage).
  previewPage(file: string): Promise<PreviewPage>;
  // Opens such a page, by its file, in the app the system opens pages with, such as the
  // browser.
  openPreview(file: string): Promise<void>;
}
