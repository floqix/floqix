import type { RollbackPreview } from '../../../../lib/bridge.ts';

// A rollback you've asked for and not yet confirmed or cancelled (see rollBack in
// ClaudeInput.tsx): the place in the conversation of the answer it goes back to before
// (index), what it would do to the files once the main process has said (preview),
// whether it's under way (busy), and what kept it from happening (error).
export interface AskedRollback {
  index: number;
  preview?: RollbackPreview;
  busy: boolean;
  error?: string;
}
