// Adapted from the reference design's ending for a turn you stopped; see
// THIRD_PARTY_NOTICES.md. Modified from the original: with Myna's stop-circle icon, and
// only the roll back and fork buttons in the row where it has its copy, roll back and
// fork buttons, or the row empty when the turn can be neither rolled back nor forked.

import { StopCircle } from '@mynaui/icons-react';
import { ReplyActions } from '@/components/claude-input/components/message-list/components/turn/components/reply-actions/ReplyActions';
import type { ForkResult } from '@/lib/interfaces/ForkResult';

// What a turn shows when you stopped Claude before it answered (see stop in
// ClaudeInput.tsx): under "Worked for" and closer to it than the turn's usual 10px
// (4px), a 14px stop-circle beside "You stopped Claude" in 14px text, both
// in the chat's grey (chat-muted). Then, 2px down, the 28px row the turn ends on, as a
// reply's does (ReplyActions), so the conversation ends the same distance above the
// text box as after a reply. Its Roll back rolls the conversation back to before the
// turn (onRollback), and its Fork forks the conversation as the stop left it (onFork;
// working, waiting and latest as for a reply); when the turn can be neither, the row is
// empty.
// It appears in place, as a reply does.
interface TurnStoppedProps {
  onRollback?: () => void;
  onFork?: () => Promise<ForkResult | undefined>;
  working?: boolean;
  waiting?: boolean;
  latest?: boolean;
}

export function TurnStopped({ onRollback, onFork, working = false, waiting = false, latest = true }: TurnStoppedProps) {
  return (
    <div className="-mt-1.5 flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 items-start gap-2">
        <StopCircle
          size={14}
          viewBox="1.2 1.2 21.6 21.6"
          stroke={1.35}
          aria-hidden="true"
          className="mt-[3px] shrink-0 text-chat-muted"
        />
        <span className="min-w-0 text-label text-chat-muted">You stopped Claude</span>
      </div>
      {onRollback || onFork ? (
        <ReplyActions stopped onRollback={onRollback} onFork={onFork} working={working} waiting={waiting} latest={latest} />
      ) : (
        <div aria-hidden="true" className="-mt-1 h-7" />
      )}
    </div>
  );
}
