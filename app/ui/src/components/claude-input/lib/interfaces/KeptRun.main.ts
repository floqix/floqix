import type { Answer } from '../../../../lib/bridge.ts';

// A run that a claude on a host works on, as it's kept while the app is closed (see
// HostClaudeRecord, and ChatRuns.takeUp): its ID; when claude started on what it's answering
// now; whether you've stopped that; its answers that the conversation wasn't saved with yet;
// and how many answers it has had (numbered).
export interface KeptRun {
  id: string;
  turnStartedAt: number;
  stopping: boolean;
  answers: Answer[];
  numbered: number;
}
