import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { PlaybackState } from '../lib/interfaces/PlaybackState';

// The bar over a demo that steps it through the sample session (playback): Start over,
// which goes back to before Claude made anything; which step it shows, of how many, and
// what happens at it; then Back and Next. A demo's own switches (children), when it has
// any, sit at the bar's end.
//
// Its look: the app's small grey buttons, and Next in near-black, 28px tall, with the
// step in 12px grey between them.
interface PlaybackBarProps {
  playback: PlaybackState;
  children?: ReactNode;
}

export function PlaybackBar({ playback, children }: PlaybackBarProps) {
  const { step, count, snapshot } = playback;

  function handleStartOver() {
    playback.startOver();
  }

  function handleBack() {
    playback.back();
  }

  function handleNext() {
    playback.next();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
      <p className="min-w-0 flex-1 truncate text-small text-muted-foreground">
        <span className="tabular-nums">
          {step + 1} of {count}
        </span>
        {' · '}
        {snapshot.caption}
      </p>
      {children}
      <button type="button" onClick={handleBack} disabled={step === 0} className={DIALOG_BUTTONS_SMALL.secondary}>
        Back
      </button>
      <button type="button" onClick={handleNext} disabled={step === count - 1} className={DIALOG_BUTTONS_SMALL.primary}>
        Next
      </button>
    </div>
  );
}
