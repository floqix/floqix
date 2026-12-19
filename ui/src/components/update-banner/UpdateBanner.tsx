import { useEffect, useState } from 'react';
import { ArrowUpCircle, X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import type { AppUpdate } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { WhatsNewDialog } from './components/WhatsNewDialog';
import { DismissedUpdate } from './lib/dismissedUpdate';

// The banner at the top of the centre panel that says a newer version of the app is out,
// once the main process finds one on GitHub (see UpdateBanner.main.ts): "Floqix 1.2.0 is
// available.", then What's new, which opens what changed (WhatsNewDialog), Update, which
// opens the release on GitHub to download the installer there, as the app doesn't install
// it itself yet, and a ✕. As the user asked, the ✕ hides that version's banner for good,
// even after the app restarts (DismissedUpdate); a newer version shows it again.
//
// Its look, the user's pick in a design review: a white card (card) at the top of the
// panel's column (centre-column), 12px down, 44px tall, with the hairline edge, 10px
// corners and the small raised button's line under it (shadow-elevation-sm), fading in
// over 200ms. In it, 12px in at the start: a 16px arrow up in a circle in the accent
// blue, the words in 13px near-black, What's new as a link, Update as a popup's smaller
// main button, and a quiet ✕ (IconButton) whose tooltip says it hides this update.
export function UpdateBanner() {
  const [update, setUpdate] = useState<AppUpdate | null>(null);
  const [dismissed, setDismissed] = useState(DismissedUpdate.version);
  const [notesOpen, setNotesOpen] = useState(false);

  // Asked once, as the main process may have found one before the page came, then told
  // of each newer one it finds.
  useEffect(() => {
    let mounted = true;
    window.updates.latest().then((found) => {
      if (mounted && found) setUpdate(found);
    });
    const stop = window.updates.onFound(setUpdate);
    return () => {
      mounted = false;
      stop();
    };
  }, []);

  if (!update || update.version === dismissed) return null;
  const { version } = update;

  function handleOpenNotes() {
    setNotesOpen(true);
  }

  function handleDismiss() {
    DismissedUpdate.remember(version);
    setDismissed(version);
  }

  return (
    // In the panel's column, as the chat's conversation and text box are (see
    // CentrePanel), 16px in at the left and 44px at the right, as the chat keeps them.
    <div ref={ColumnArea.ref} className="shrink-0 pt-3 pr-11 pl-4">
      <div
        role="status"
        className="centre-column flex h-11 animate-in items-center gap-2.5 rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm duration-200 fade-in-0 motion-reduce:animate-none"
      >
        <span className="flex text-accent-blue">
          <ArrowUpCircle size={16} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 truncate text-control text-foreground">Floqix {version} is available.</p>
        <button
          type="button"
          onClick={handleOpenNotes}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          What's new
        </button>
        <a href={update.url} className={DIALOG_BUTTONS_SMALL.primary}>
          Update
        </a>
        <IconButton label="Close" tooltip="Don't show this update again" onClick={handleDismiss}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
      <WhatsNewDialog open={notesOpen} onOpenChange={setNotesOpen} update={update} />
    </div>
  );
}
