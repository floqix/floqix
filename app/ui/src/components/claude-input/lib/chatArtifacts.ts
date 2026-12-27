// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { Artifact, ReportedArtifact } from '../../../lib/bridge.ts';
import { ArtifactKinds } from '../../../lib/artifactKinds.ts';

// What Claude made in a chat and reported, its artifacts, as the chat keeps them, the
// first report first (see ReportedArtifact in src/lib/bridge.ts): taking in each report
// as it comes, and telling one artifact from another.
export class ChatArtifacts {
  // How many of a hash's characters tell a commit from the others in a chat, as git
  // abbreviates a hash, and as Claude reports one at least.
  private static readonly SHORT_SHA = 7;

  // The chat's artifacts (artifacts) with a report (reported) taken in: in place of an
  // earlier report of the same commit, pull request or preview, which keeps its place and
  // takes what the new report says (see updated); or else at the end.
  static withReport(artifacts: ReportedArtifact[], reported: ReportedArtifact) {
    const index = artifacts.findIndex((artifact) => ChatArtifacts.same(artifact, reported));
    const earlier = artifacts[index];
    if (!earlier) return [...artifacts, reported];
    return artifacts.with(index, ChatArtifacts.updated(earlier, reported));
  }

  // Whether a report (reported) brings the chat, whose artifacts were artifacts, something
  // it hasn't shown yet: a commit, pull request or preview it doesn't have, or a preview it
  // has, reported again after its last report, as Claude does once it has changed the
  // page, such as a design review it built again. A report the chat already took, which
  // comes again as the page reloads (see ReportedArtifacts), is no news.
  static isNews(artifacts: ReportedArtifact[], reported: ReportedArtifact) {
    const earlier = artifacts.find((artifact) => ChatArtifacts.same(artifact, reported));
    if (!earlier) return true;
    if (!ArtifactKinds.isPreview(earlier)) return false;
    return reported.reportedAt > (earlier.editedAt ?? earlier.reportedAt);
  }

  // A name for the artifact that stays the same through every report of it, such as for
  // React's key: a commit by its repository's folder and its abbreviated hash, a pull
  // request by its URL, and a preview by its file. No other kind is reported, but one would
  // go by its kind.
  static keyOf(artifact: Artifact) {
    if (ArtifactKinds.isCommit(artifact)) return `commit ${artifact.folder ?? ''} ${artifact.sha.slice(0, ChatArtifacts.SHORT_SHA)}`;
    if (ArtifactKinds.isPullRequest(artifact)) return `pull_request ${artifact.url}`;
    if (ArtifactKinds.isPreview(artifact)) return `preview ${artifact.file}`;
    return artifact.kind;
  }

  // Whether two reports are of the same thing: the same commit, in the same repository,
  // by its hash, which either may abbreviate; the same pull request, by its URL; or the
  // same preview, by its file.
  private static same(a: Artifact, b: Artifact) {
    if (ArtifactKinds.isCommit(a) && ArtifactKinds.isCommit(b)) {
      return a.folder === b.folder && (a.sha.startsWith(b.sha) || b.sha.startsWith(a.sha));
    }
    if (ArtifactKinds.isPullRequest(a) && ArtifactKinds.isPullRequest(b)) return a.url === b.url;
    if (ArtifactKinds.isPreview(a) && ArtifactKinds.isPreview(b)) return a.file === b.file;
    return false;
  }

  // An earlier report (earlier) with what a later one of the same thing says (later): the
  // later's fields where it has them, the longer of the two hashes, and the earlier's time,
  // which is when Claude made it. A preview also takes the later's time as when it was
  // edited, as Claude reports a page again once it has changed it.
  private static updated(earlier: ReportedArtifact, later: ReportedArtifact) {
    if (ArtifactKinds.isCommit(earlier) && ArtifactKinds.isCommit(later)) {
      const sha = later.sha.length > earlier.sha.length ? later.sha : earlier.sha;
      return { ...earlier, ...later, sha, reportedAt: earlier.reportedAt };
    }
    if (ArtifactKinds.isPullRequest(earlier) && ArtifactKinds.isPullRequest(later)) return { ...earlier, ...later, reportedAt: earlier.reportedAt };
    if (ArtifactKinds.isPreview(earlier) && ArtifactKinds.isPreview(later)) {
      return { ...earlier, ...later, reportedAt: earlier.reportedAt, ...ChatArtifacts.edited(earlier, later) };
    }
    return earlier;
  }

  // When a preview was last edited (editedAt), going by an earlier report of it (earlier)
  // and a later one (later), or nothing while it hasn't been: a report the chat already
  // has comes again as the page reloads (see ReportedArtifacts), and is no edit.
  private static edited(earlier: ReportedArtifact, later: ReportedArtifact) {
    const last = Math.max(earlier.editedAt ?? earlier.reportedAt, later.reportedAt);
    return last > earlier.reportedAt ? { editedAt: last } : {};
  }
}
