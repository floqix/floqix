import { Check, X } from '@mynaui/icons-react';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { DemoAsks } from '../lib/demoAsks';

// What takes the card's place once you've answered request (decision): a line in the
// chat's grey that says what came of it, with a tick, or a ✕ for Deny, over the text
// box, which comes back in the app as the card goes.
interface AnsweredProps {
  request: PermissionRequest;
  decision: PermissionDecision;
}

export function Answered({ request, decision }: AnsweredProps) {
  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="flex items-center gap-1.5 px-1 text-small text-chat-muted">
        {decision === 'deny' ? <X size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
        {DemoAsks.outcome(request, decision)}
      </p>
      <div className="rounded-2xl border bg-card px-7 pt-5 pb-14 text-prompt text-muted-foreground">Message the agent</div>
    </div>
  );
}
