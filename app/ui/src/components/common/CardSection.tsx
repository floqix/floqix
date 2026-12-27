import type { ReactNode } from 'react';

// A section of a page (title), such as the Performance page's Typing or a host's Health,
// with a line under its heading on what it shows (description), something that acts on it
// or a figure for it at the end of the heading's line (action), and what it shows under
// that (children): in one card (card, the default), or as they are, such as graphs that
// are cards themselves.
//
// Its look: a 14px medium heading in near-black on a 20px line, 16px in, so it lines up
// with the text in the card, the line under it in grey 13px text, and 12px under those,
// a white card with 8px corners and no edge, one step up from the panel's background,
// 4px inside at top and bottom, its rows parted by hairlines.
interface CardSectionProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  card?: boolean;
  children: ReactNode;
}

export function CardSection({ title, description, action, card = true, children }: CardSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <div className="flex h-5 items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-label font-medium text-foreground">{title}</h2>
          {action && <div className="flex shrink-0 items-center">{action}</div>}
        </div>
        {description && <p className="text-control text-pretty text-muted-foreground">{description}</p>}
      </div>
      {card ? <div className="flex flex-col divide-y divide-border overflow-hidden rounded-md bg-card py-1">{children}</div> : children}
    </section>
  );
}
