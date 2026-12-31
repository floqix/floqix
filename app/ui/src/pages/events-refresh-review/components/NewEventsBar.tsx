import { ArrowUp } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { NewEventsWords } from '../lib/newEventsWords';

// Option C's bar over the table, which stays at the top of the page as you scroll: how many events
// came in that the table doesn't list yet (waiting), on a button that shows them (onShow), or that
// there are none, or that the app can't tell, as reading fails (live). It's there all along, so the
// table doesn't move as events come in, and it's one button throughout, so it keeps the focus.
//
// Its look is that of the row under the table that shows older ones: in the middle of a white bar
// with a hairline under it, a 28px button, light grey while there's something to show, and otherwise
// only its words, in 12px grey.
interface NewEventsBarProps {
  waiting: number;
  live: boolean;
  onShow: () => void;
}

export function NewEventsBar({ waiting, live, onShow }: NewEventsBarProps) {
  const none = live ? NewEventsWords.of(0) : "Couldn't check for new events";

  function handleClick() {
    if (waiting > 0) onShow();
  }

  return (
    <div className="sticky top-0 z-10 flex justify-center bg-card py-1.5">
      <button
        type="button"
        aria-disabled={waiting === 0}
        onClick={handleClick}
        className={waiting > 0 ? PageButtons.SECONDARY_SM : 'h-7 cursor-default rounded-md px-2.5 text-small text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring'}
      >
        {waiting > 0 ? (
          <span className="flex items-center gap-1.5 tabular-nums">
            <ArrowUp size={14} aria-hidden="true" className="shrink-0" />
            Show {NewEventsWords.of(waiting)}
          </span>
        ) : (
          none
        )}
      </button>
      <span role="status" className="sr-only">
        {waiting > 0 ? 'New events came in.' : ''}
      </span>
    </div>
  );
}
