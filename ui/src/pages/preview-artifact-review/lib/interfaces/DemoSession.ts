import type { CommitArtifact } from '../../../../lib/bridge.ts';
import type { DemoPreview } from './DemoPreview.ts';

// One of the sessions in a demo's sidebar: its title, what you asked (message) and when
// (askedAt, a Date.now() time), what Claude answered (reply), the preview it made, if
// any, and the commits it made, as the side panel lists them.
export interface DemoSession {
  id: number;
  title: string;
  message: string;
  askedAt: number;
  reply: string;
  preview?: DemoPreview;
  commits: (CommitArtifact & { reportedAt: number })[];
}
