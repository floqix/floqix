import type { ReportedArtifact } from '../bridge.ts';

// The event that tells the page of something Claude made, as it reported it (see
// RunEvent), with when (see ReportedArtifact), for the chat to keep and its side panel to
// show.
export interface ArtifactRunEvent {
  type: 'artifact';
  artifact: ReportedArtifact;
}
