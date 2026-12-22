import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { Playback } from '../../../lib/playback';

// The bar over a demo that steps it through the sample session (playback): Start over,
// which goes back to before Claude made anything; which step it shows, of how many, and
// what happens at it; then Back and Next.
//
// Its look: the app's small grey buttons, and Next in near-black, 28px tall, with the
// step in 12px grey between them.
interface PlaybackBarProps {
  playback: Playback;
}

export function PlaybackBar({ playback }: PlaybackBarProps) {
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
          {playback.stepShown() + 1} of {playback.stepCount()}
        </span>
        {' · '}
        {playback.snapshot().caption}
      </p>
      <button type="button" onClick={handleBack} disabled={playback.isAtStart()} className={DIALOG_BUTTONS_SMALL.secondary}>
        Back
      </button>
      <button type="button" onClick={handleNext} disabled={playback.isAtEnd()} className={DIALOG_BUTTONS_SMALL.primary}>
        Next
      </button>
    </div>
  );
}
