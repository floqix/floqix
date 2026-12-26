import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { ColumnArea } from '@/lib/columnArea';
import { IconButton } from './IconButton';

// The icon's colour, by what the banner brings: news, or a problem.
const TONES = { news: 'text-accent-blue', problem: 'text-destructive' };

// A banner across the top of the centre panel, over the chat or the page in its place,
// such as the one that offers another version of the app (UpdateBanner): an icon, what it
// says (children), what you can do about it (actions), such as a link or a button, and a
// ✕ (onClose), whose tooltip says what closing it does (closeTooltip).
//
// Its look, which the user picked in a design review of the update banner: a white card
// (card) at the top of the panel's column (centre-column), 12px down, 44px tall, with the
// hairline edge, 10px corners and the small raised button's line under it
// (shadow-elevation-sm), fading in over 200ms. In it, 12px in at the start: the icon,
// 16px, in the accent blue for news and in the red for a problem (tone), the words in
// 13px near-black, the actions at the right, 10px apart, and a quiet ✕ (IconButton).
// Where they don't fit on one line, as in a narrow window, the actions go under the
// words, and the words wrap, so none of them are cut off, with the icon and the ✕ still
// beside the first line.
interface BannerProps {
  icon: ReactNode;
  tone: 'news' | 'problem';
  children: ReactNode;
  actions: ReactNode;
  closeTooltip: string;
  onClose: () => void;
}

export function Banner({ icon, tone, children, actions, closeTooltip, onClose }: BannerProps) {
  function handleClose() {
    onClose();
  }

  return (
    // In the panel's column, as the chat's conversation and text box are (see
    // CentrePanel), 16px in at the left and 44px at the right, as the chat keeps them.
    <div ref={ColumnArea.ref} className="shrink-0 pt-3 pr-11 pl-4">
      {/* Each thing on the first line is 28px tall, as the tallest, a button, is, so they
          line up there however many lines come under it. */}
      <div
        role="status"
        className="centre-column flex animate-in items-start gap-2.5 rounded-[10px] border border-border bg-card py-1.75 pr-2 pl-3 shadow-elevation-sm duration-200 fade-in-0 motion-reduce:animate-none"
      >
        <span className={`flex h-7 shrink-0 items-center ${TONES[tone]}`}>{icon}</span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5">
          <p className="min-w-0 flex-auto py-1 text-control wrap-anywhere text-foreground">{children}</p>
          <div className="flex min-h-7 flex-wrap items-center gap-x-2.5">{actions}</div>
        </div>
        <span className="flex h-7 shrink-0 items-center">
          <IconButton label="Close" tooltip={closeTooltip} onClick={handleClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </span>
      </div>
    </div>
  );
}
