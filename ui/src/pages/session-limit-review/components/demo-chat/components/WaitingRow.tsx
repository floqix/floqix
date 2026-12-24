import { ClockCircle } from '@mynaui/icons-react';
import { Hourglass } from 'lucide-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { SessionLimit } from '@/pages/session-limit-review/lib/sessionLimit';

// What shows under your message while the session waits its turn, in the thinking row's
// place and at its size, 28px tall in the chat's grey: the same mark as its row in the
// sidebar has (mark), unless that's its place in line, which the words say already; where
// it is in line (place); and why it waits, the project's limit (limit). Then Start now, a
// page's small grey button, which starts it right away, one over the limit (onStartNow),
// and Change limit, a link to where the limit is set, where there's somewhere to go
// (onChangeLimit).
interface WaitingRowProps {
  limit: number;
  place: number;
  mark: MarkKind;
  onStartNow: () => void;
  onChangeLimit?: () => void;
}

export function WaitingRow({ limit, place, mark, onStartNow, onChangeLimit }: WaitingRowProps) {
  function handleStartNow() {
    onStartNow();
  }

  function handleChangeLimit() {
    onChangeLimit?.();
  }

  return (
    <div className="flex min-h-7 flex-wrap items-center gap-2 text-label text-chat-muted">
      {mark === 'clock' && <ClockCircle size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="shrink-0" />}
      {mark === 'hourglass' && <Hourglass size={13} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />}
      <span role="status">{SessionLimit.placeInWords(place)}</span>
      <span aria-hidden="true">·</span>
      <span>
        {DemoProject.NAME} runs {SessionLimit.inWords(limit)}
      </span>
      <span className="ml-1 flex items-center gap-3">
        <button type="button" onClick={handleStartNow} className={DIALOG_BUTTONS_SMALL.secondary}>
          Start now
        </button>
        {onChangeLimit && (
          <button
            type="button"
            onClick={handleChangeLimit}
            className="cursor-pointer rounded-sm text-small text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Change limit
          </button>
        )}
      </span>
    </div>
  );
}
