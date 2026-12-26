import { CheckCircle, X } from '@mynaui/icons-react';
import type { DemoRun } from '@/pages/side-panel-diff-review/lib/demo-session/demoRun';

// What came of the change in view, where it stays after your answer: that Claude waits for it, or
// that you allowed the change or denied it (run).
interface AnswerNoteProps {
  run: DemoRun;
}

export function AnswerNote({ run }: AnswerNoteProps) {
  switch (run.latestAnswer()) {
    case 'allow':
      return (
        <span className="flex min-w-0 items-center gap-1 text-small text-muted-foreground">
          <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />
          Allowed
        </span>
      );
    case 'deny':
      return (
        <span className="flex min-w-0 items-center gap-1 text-small text-muted-foreground">
          <X size={14} aria-hidden="true" className="shrink-0 text-destructive" />
          Denied
        </span>
      );
    default:
      return <span className="min-w-0 truncate text-small text-muted-foreground">Waiting for your answer</span>;
  }
}
