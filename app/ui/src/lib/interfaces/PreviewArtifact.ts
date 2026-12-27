import type { Artifact } from './Artifact.ts';

// A preview Claude made in a chat, as it reported it (see ReportArtifactTool in
// src/lib/app-mcp-server/): a page it wrote for you to look at, such as a mockup of a
// design, by its HTML file, as an absolute path (file); and when Claude said, what the
// page shows (title).
export interface PreviewArtifact extends Artifact {
  kind: 'preview';
  file: string;
  title?: string;
}
