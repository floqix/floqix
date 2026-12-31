import { ArrowUp } from '@mynaui/icons-react';
import { NewEventsWords } from '../lib/newEventsWords';

// Option D's button over the table, there while events that came in are out of sight above what you're
// reading (count), which goes to them (onShow). Screen readers hear that there are some, once,
// rather than each time their count goes up.
//
// Its look is that of the chat's button back to the latest message (see JumpToLatest), with words: a
// 28px pill of light grey with a faint edge and a 1px line under it, 12px from the top, a 14px arrow
// before 12px medium near-black text. Hovering turns it white. It appears and goes at once.
interface NewEventsButtonProps {
  count: number;
  onShow: () => void;
}

export function NewEventsButton({ count, onShow }: NewEventsButtonProps) {
  function handleClick() {
    onShow();
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center">
      {count > 0 && (
        <button
          type="button"
          onClick={handleClick}
          className="pointer-events-auto inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-secondary bg-clip-padding pr-3 pl-2 text-small font-medium whitespace-nowrap text-foreground tabular-nums shadow-elevation-sm outline-none select-none hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowUp size={14} aria-hidden="true" />
          {NewEventsWords.of(count)}
        </button>
      )}
      <span role="status" className="sr-only">
        {count > 0 ? 'New events came in above.' : ''}
      </span>
    </div>
  );
}
