import { Hourglass } from 'lucide-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';

// What shows under your message in place of "Thinking" (see ThinkingRow) while the session
// waits its turn to run, as its project runs as many sessions as it may (see
// ConcurrencyManager): the hourglass its row in the sidebar has, where it is in line
// (position), "2nd in line", or "2nd in line with your answer" once you've answered what
// Claude asked, and why it waits: "Website runs at most 2 concurrent sessions",
// projectName being the project's name. After them, Start now runs the session at once
// (onStartNow), though that takes the project past its limit, unless it can't run now, and
// Change limit opens the project's settings on it (onChangeLimit).
//
// Its look is ThinkingRow's, so its words are where that row's are as one takes the other's
// place: 14px text in the chat's grey, in a line 28px tall, starting 20px in, after the 13px
// hourglass, with 8px between its parts. Then, 12px on, the small grey button and a link in
// 12px. In a narrow chat they go on a line of their own, 4px under the words. Screen readers
// hear the position as a status, so they announce each change.
interface WaitingRowProps {
  position: PositionInLine;
  projectName: string;
  onStartNow?: () => void;
  onChangeLimit: () => void;
}

export function WaitingRow({ position, projectName, onStartNow, onChangeLimit }: WaitingRowProps) {
  const { limit } = position;
  const words = ConcurrencyLimitWords.position(position.position);

  return (
    <div className="flex flex-wrap items-center gap-x-3 text-label text-chat-muted">
      <span className="flex min-w-0 items-start gap-2 py-1">
        <span aria-hidden="true" className="flex h-5 w-3 shrink-0 items-center justify-start">
          <Hourglass size={13} strokeWidth={1.5} className="shrink-0" />
        </span>
        <span className="min-w-0 break-words">
          <span role="status">{position.answered ? `${words} with your answer` : words}</span>
          {limit !== undefined && (
            <>
              <span aria-hidden="true"> · </span>
              {projectName} runs at most {ConcurrencyLimitWords.sessions(limit)}
            </>
          )}
        </span>
      </span>
      <span className="flex items-center gap-3">
        {onStartNow && (
          <button type="button" onClick={onStartNow} className={DIALOG_BUTTONS_SMALL.secondary}>
            Start now
          </button>
        )}
        <button
          type="button"
          onClick={onChangeLimit}
          className="cursor-pointer rounded-sm text-small text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Change limit
        </button>
      </span>
    </div>
  );
}
