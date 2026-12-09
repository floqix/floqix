import { ArrowDown } from '@mynaui/icons-react';

// The button that takes you back to the newest message, shown while you've scrolled
// away from it. A click hands that wish to onJump; MessageList decides when the button
// shows and how the list gets there (see FollowEnd's jumpToLatest).
//
// Its look: a 28px circle of light grey (secondary) with a faint 4% edge (border-strong)
// and a 1px line of 6% near-black under it (shadow-elevation-sm), centred 12px above the
// text box, with Myna's 20px down arrow in near-black. Hovering turns it white (card);
// pressing changes nothing more. Keyboard focus shows a 2px grey outline 2px out. Its
// colours ease over 200ms, and not at all under reduced motion. It appears and goes at
// once.
interface JumpToLatestProps {
  onJump: () => void;
}

export function JumpToLatest({ onJump }: JumpToLatestProps) {
  function handleClick() {
    onJump();
  }

  return (
    <button
      type="button"
      aria-label="Jump to latest"
      title="Jump to latest"
      onClick={handleClick}
      className="absolute bottom-3 left-1/2 inline-flex size-7 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-secondary bg-clip-padding text-foreground shadow-elevation-sm outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <ArrowDown size={20} aria-hidden="true" />
    </button>
  );
}
