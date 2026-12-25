import type { KeyboardEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { PermissionDecision } from '@/lib/bridge';
import { TrustDemo } from '../lib/trustDemo';

// Option B's card, in the text box's place, as the permission card is: what trusting the
// repository lets it do, and Deny, Allow once and Trust floqix, which answer the session
// (onAnswer). Escape denies, as on the permission card.
interface TrustCardProps {
  onAnswer: (decision: PermissionDecision) => void;
}

export function TrustCard({ onAnswer }: TrustCardProps) {
  const name = TrustDemo.REPOSITORY;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') onAnswer('deny');
  }

  return (
    <div role="group" aria-label={`Trust ${name}?`} tabIndex={-1} onKeyDown={handleKeyDown} className="flex flex-col gap-2 rounded-2xl border bg-card px-4 py-3.5 outline-none">
      <p className="text-label text-foreground">Trust {name} on this container?</p>
      <p className="text-small-relaxed text-chat-muted">
        Claude wants to make a worktree of /workspace/{name}. Once it's trusted, its .claude settings, hooks and git config can run commands in every
        session here, without asking. Trust it if you know what's in it.
      </p>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button type="button" onClick={() => onAnswer('deny')} className={PageButtons.SECONDARY_SM}>
          Deny
        </button>
        <button type="button" onClick={() => onAnswer('allow')} className={PageButtons.SECONDARY_SM}>
          Allow once
        </button>
        <button type="button" onClick={() => onAnswer('allow-always')} className={PageButtons.PRIMARY_SM}>
          Trust {name}
        </button>
      </div>
    </div>
  );
}
