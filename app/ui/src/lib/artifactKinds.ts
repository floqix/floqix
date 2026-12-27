// Its imports come by their path rather than through @/, and with their extension, so the
// main process and the tests, which Node runs, can load it.
import type { Artifact, CommitArtifact, PreviewArtifact, PullRequestArtifact } from './bridge.ts';

// Which kind an artifact Claude reported is, by its kind (see Artifact in
// src/lib/interfaces/): each test narrows the artifact, as the chat keeps it or as Claude
// reported it (Given), to that kind, with all it has besides, such as when it came (see
// ReportedArtifact).
export class ArtifactKinds {
  // Whether the artifact is a commit.
  static isCommit<Given extends Artifact>(artifact: Given): artifact is Given & CommitArtifact {
    return artifact.kind === 'commit';
  }

  // Whether the artifact is a pull request.
  static isPullRequest<Given extends Artifact>(artifact: Given): artifact is Given & PullRequestArtifact {
    return artifact.kind === 'pull_request';
  }

  // Whether the artifact is a preview, a page Claude made for you to look at.
  static isPreview<Given extends Artifact>(artifact: Given): artifact is Given & PreviewArtifact {
    return artifact.kind === 'preview';
  }
}
