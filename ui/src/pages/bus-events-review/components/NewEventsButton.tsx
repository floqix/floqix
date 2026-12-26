import { ArrowDown, ArrowUp } from '@mynaui/icons-react';

const ARROWS = { up: ArrowUp, down: ArrowDown };

// The button over a list that holds still, which shows the events that came since (count) and
// goes to them, at the list's top (towards="up") or its end. With none, it goes back to the latest
// one, as the chat's Jump to latest does.
//
// Its look is that button's, with words: a 28px pill of light grey with a faint edge and a 1px
// line under it, and a 14px arrow before 12px medium near-black text. Hovering turns it white.
interface NewEventsButtonProps {
  count: number;
  towards: keyof typeof ARROWS;
  onShow: () => void;
}

export function NewEventsButton({ count, towards, onShow }: NewEventsButtonProps) {
  const Arrow = ARROWS[towards];

  function handleClick() {
    onShow();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-secondary bg-clip-padding pr-3 pl-2 text-small font-medium whitespace-nowrap text-foreground tabular-nums shadow-elevation-sm outline-none select-none hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Arrow size={14} aria-hidden="true" />
      {count === 0 ? 'Jump to latest' : `${count} new ${count === 1 ? 'event' : 'events'}`}
    </button>
  );
}
