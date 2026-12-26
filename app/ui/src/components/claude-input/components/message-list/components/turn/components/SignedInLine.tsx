import { CheckCircle } from '@mynaui/icons-react';

// The line under a message that went again once Claude was signed in on the chat's host
// (see SignInCard), in place of the card that signed it in: a 14px green check, then
// "Claude is signed in as" and the account's email address (account), when claude names
// one, in 12px of the chat's grey. The check grows in over 200ms, unless the message was
// saved when the app last closed (restored) or motion is reduced.
interface SignedInLineProps {
  account?: string;
  restored?: boolean;
}

export function SignedInLine({ account, restored = false }: SignedInLineProps) {
  const growsIn = restored ? '' : 'animate-in duration-200 fade-in-0 zoom-in-60 motion-reduce:animate-none';

  return (
    <p className="flex items-center gap-2 text-small-relaxed text-chat-muted">
      <CheckCircle size={14} aria-hidden="true" className={`shrink-0 text-success ${growsIn}`} />
      <span className="min-w-0 wrap-anywhere">{account === undefined ? 'Claude is signed in' : `Claude is signed in as ${account}`}</span>
    </p>
  );
}
