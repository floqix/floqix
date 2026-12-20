import { useState } from 'react';
import { InfoCircle, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ColumnArea } from '@/lib/columnArea';
import { EarlyDevelopment } from '@/lib/earlyDevelopment';
import { DismissedBanner } from './lib/dismissedBanner';

// The banner at the top of the centre panel that says Floqix is in early development, from
// the first time an installed copy of the app starts until you close it (see
// EarlyDevelopment): "Floqix is in early development, so expect bugs.", then Report a
// problem, which opens a new issue on GitHub with the app's version and system filled in,
// and a ✕, which hides it for good, even after the app restarts (DismissedBanner). A copy run from source shows it only when
// started with --early-development-banner. When the update banner shows too, it's under
// this one (see MainPage), so it never moves this one down as it comes.
//
// Its look is the update banner's (see UpdateBanner): a white card (card) at the top of
// the panel's column (centre-column), 12px down, 44px tall, with the hairline edge, 10px
// corners and the small raised button's line under it (shadow-elevation-sm), fading in
// over 200ms. In it, 12px in at the start: a 16px i in a circle in the accent blue, the
// words in 13px near-black, Report a problem as a link, and a quiet ✕ (IconButton) whose
// tooltip says the banner won't show again.
export function EarlyDevelopmentBanner() {
  const showsBanner = EarlyDevelopment.useShowsBanner();
  const newIssueLink = EarlyDevelopment.useNewIssueLink();
  const [dismissed, setDismissed] = useState(DismissedBanner.isDismissed);
  // Once both answers are in, so the link never comes after the words.
  if (!showsBanner || !newIssueLink || dismissed) return null;

  function handleDismiss() {
    DismissedBanner.remember();
    setDismissed(true);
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
          <InfoCircle size={16} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 truncate text-control text-foreground">Floqix is in early development, so expect bugs.</p>
        <a
          href={newIssueLink}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Report a problem
        </a>
        <IconButton label="Close" tooltip="Don't show this again" onClick={handleDismiss}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
