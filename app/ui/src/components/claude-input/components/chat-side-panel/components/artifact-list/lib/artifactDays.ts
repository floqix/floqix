// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { ReportedArtifact } from '../../../../../../../lib/bridge.ts';

// A chat's artifacts by when Claude made each (reportedAt), as the side panel lists them.
export class ArtifactDays {
  // Artifacts (the first report first), the newest first. Of two made at the same moment,
  // the one reported later is the newer.
  static newestFirst<Artifact extends ReportedArtifact>(artifacts: Artifact[]) {
    return artifacts.toReversed().sort((a, b) => b.reportedAt - a.reportedAt);
  }

  // The days on which artifacts were made, the newest first, each with its midnight
  // (start, a Date.now() time) and what was made that day, the newest first.
  static of(artifacts: ReportedArtifact[]) {
    const days = Map.groupBy(ArtifactDays.newestFirst(artifacts), ({ reportedAt }) => new Date(reportedAt).setHours(0, 0, 0, 0));
    return [...days].map(([start, made]) => ({ start, artifacts: made }));
  }
}
