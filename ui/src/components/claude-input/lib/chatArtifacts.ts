// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { Artifact, ReportedArtifact } from '../../../lib/bridge.ts';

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

  // Whether the chat's artifacts (artifacts) already hold the commit, pull request or
  // preview a report (reported) is of, as when Claude reports it again.
  static has(artifacts: Artifact[], reported: Artifact) {
    return artifacts.some((artifact) => ChatArtifacts.same(artifact, reported));
  }

  // A name for the artifact that stays the same through every report of it, such as for
  // React's key: a commit by its repository's folder and its abbreviated hash, a pull
  // request by its URL, and a preview by its file.
  static keyOf(artifact: Artifact) {
    if (artifact.kind === 'commit') return `commit ${artifact.folder ?? ''} ${artifact.sha.slice(0, ChatArtifacts.SHORT_SHA)}`;
    if (artifact.kind === 'pull_request') return `pull_request ${artifact.url}`;
    return `preview ${artifact.file}`;
  }

  // Whether two reports are of the same thing: the same commit, in the same repository,
  // by its hash, which either may abbreviate; the same pull request, by its URL; or the
  // same preview, by its file.
  private static same(a: Artifact, b: Artifact) {
    if (a.kind === 'commit' && b.kind === 'commit') {
      return a.folder === b.folder && (a.sha.startsWith(b.sha) || b.sha.startsWith(a.sha));
    }
    if (a.kind === 'pull_request' && b.kind === 'pull_request') return a.url === b.url;
    if (a.kind === 'preview' && b.kind === 'preview') return a.file === b.file;
    return false;
  }

  // An earlier report (earlier) with what a later one of the same thing says (later): the
  // later's fields where it has them, the longer of the two hashes, and the earlier's time,
  // which is when Claude made it. A preview also takes the later's time as when it was
  // edited, as Claude reports a page again once it has changed it.
  private static updated(earlier: ReportedArtifact, later: ReportedArtifact): ReportedArtifact {
    if (earlier.kind === 'commit' && later.kind === 'commit') {
      const sha = later.sha.length > earlier.sha.length ? later.sha : earlier.sha;
      return { ...earlier, ...later, sha, reportedAt: earlier.reportedAt };
    }
    if (earlier.kind === 'pull_request' && later.kind === 'pull_request') return { ...earlier, ...later, reportedAt: earlier.reportedAt };
    if (earlier.kind === 'preview' && later.kind === 'preview') {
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
