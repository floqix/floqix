import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoStyles } from '../lib/demoStyles';

// What takes a chat's place when it crashes, as CrashPanel draws it, with a line under
// its buttons for when the version you updated to may be why: "If this began with 1.4.0,
// you can go back to 1.3.0.", its last words a link that asks to go back (onGoBack), for
// the version running (running) and the one you had before it (before). Try again and
// Reload draw the chat again in the app, which here crashes again, so they do nothing.
//
// Its look is CrashPanel's: centred, a short message in 14px grey with the error under it
// in grey monospace, over Try again and Reload, then the line in 13px grey, 8px further
// down.
interface CrashOfferProps {
  running: string;
  before: string;
  onGoBack: () => void;
}

export function CrashOffer({ running, before, onGoBack }: CrashOfferProps) {
  function handleTryAgain() {}

  function handleGoBack() {
    onGoBack();
  }

  return (
    <div role="alert" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-label text-muted-foreground">The app hit an unexpected error.</p>
      <p className="line-clamp-4 max-w-full font-mono text-small break-words text-muted-foreground">
        TypeError: Cannot read properties of undefined (reading 'queue')
      </p>
      <div className="flex items-center gap-2">
        <button type="button" onClick={handleTryAgain} className={DIALOG_BUTTONS_SMALL.secondary}>
          Try again
        </button>
        <button type="button" onClick={handleTryAgain} className={DemoStyles.GHOST_SMALL}>
          Reload
        </button>
      </div>
      <p className="mt-2 text-control text-muted-foreground">
        If this began with {running}, you can{' '}
        <button type="button" onClick={handleGoBack} className={DemoStyles.LINK}>
          go back to {before}
        </button>
        .
      </p>
    </div>
  );
}
