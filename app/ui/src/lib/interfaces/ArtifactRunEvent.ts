import type { ReportedArtifact } from '../bridge.ts';
import type { RunEvent } from './RunEvent.ts';

// Something Claude made, as it reported it (see ReportArtifactTool in app-mcp-server/),
// with when, for the chat to keep and its side panel to show: as Claude reports it, and
// again for a chat taking up its runs (see 'claude:replay-runs'), which takes in one it
// already has in place of the one it has.
export interface ArtifactRunEvent extends RunEvent {
  type: 'artifact';
  artifact: ReportedArtifact;
}
