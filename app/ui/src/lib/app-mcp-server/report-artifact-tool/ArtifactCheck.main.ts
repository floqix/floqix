import type { Artifact } from '../../bridge.ts';

// What a report that Claude makes of an artifact comes to, once it's checked (see
// ArtifactReport.read): the artifact, checked and tidied (artifact), or what's wrong with the
// report, in words for Claude (problem), one or the other.
export interface ArtifactCheck {
  artifact?: Artifact;
  problem?: string;
}
