import { CheckCircle, X } from '@mynaui/icons-react';
import type { AskedChange } from '@/lib/interfaces/AskedChange';

// What came of the change in the side panel's Changes tab (state; see AskedChange), beside the
// tab's title, as the change stays there after your answer: that it waits for that, that you
// allowed it or denied it, or that Claude stopped before it had one. In 12px grey, on the title's
// baseline, with a green check before Allowed and a red ✕ before Denied, 14px each.
interface AnswerNoteProps {
  state: AskedChange['state'];
}

export function AnswerNote({ state }: AnswerNoteProps) {
  switch (state) {
    case 'allowed':
      return (
        <span className="flex min-w-0 items-center gap-1 text-small text-muted-foreground">
          <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />
          <span className="self-baseline">Allowed</span>
        </span>
      );
    case 'denied':
      return (
        <span className="flex min-w-0 items-center gap-1 text-small text-muted-foreground">
          <X size={14} aria-hidden="true" className="shrink-0 text-destructive" />
          <span className="self-baseline">Denied</span>
        </span>
      );
    default:
      return <span className="min-w-0 truncate text-small text-muted-foreground">{state === 'waiting' ? 'Waiting for your answer' : 'Stopped'}</span>;
  }
}
