import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { ForkButton } from './components/ForkButton';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { RollbackButton } from './components/RollbackButton';

// The row every turn ends on, under each of Claude's replies and under a turn you
// stopped (see TurnStopped): a button that copies the reply as Markdown (CopyButton),
// when there's text to copy (text); one that rolls the conversation back to before the
// turn (RollbackButton, which asks through onRollback, and is disabled while Claude
// works, or is about to once it's the session's turn to run (waiting)), when it can be
// rolled back; one that forks the conversation at the turn
// (ForkButton, which asks through onFork; working says whether Claude is working, and
// latest whether the turn is the conversation's latest answer, for what it says of the
// fork's files), when it can be forked; then when the reply came (at, a Date.now() time;
// see ChatTime.format). The row is 28px tall, 4px under the reply, or under a turn you
// stopped (stopped) 4px up into the gap over it, to sit close under TurnStopped's line,
// and starts 6px out to the left so the first button's icon lines up with the text
// above. The buttons are 2px apart.
//
// The time is 11px, in the chat's grey (64% of near-black) with even-width digits. It
// shows only while the pointer is on the reply or something in it has focus (the
// reply's group/message), fading over 150ms, and keeps its place while hidden.
interface ReplyActionsProps {
  text?: string;
  at?: number;
  onRollback?: () => void;
  onFork?: () => Promise<ForkResult | undefined>;
  working?: boolean;
  waiting?: boolean;
  latest?: boolean;
  stopped?: boolean;
}

export function ReplyActions({
  text,
  at,
  onRollback,
  onFork,
  working = false,
  waiting = false,
  latest = true,
  stopped = false,
}: ReplyActionsProps) {
  const when = at === undefined ? '' : ChatTime.format(at);

  return (
    <div className={`-ml-1.5 flex h-7 items-center gap-0.5 ${stopped ? '-mt-1' : 'mt-1'}`}>
      {text?.trim() && <CopyButton text={text} label="Copy message as Markdown" />}
      {onRollback && <RollbackButton onRollback={onRollback} disabled={working || waiting} />}
      {onFork && <ForkButton onFork={onFork} working={working} latest={latest} />}
      {when && at !== undefined && (
        <time
          dateTime={new Date(at).toISOString()}
          className="shrink-0 px-1 text-caption text-chat-muted tabular-nums opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-focus-within/message:opacity-100 group-hover/message:opacity-100 motion-reduce:transition-none"
        >
          {when}
        </time>
      )}
    </div>
  );
}
