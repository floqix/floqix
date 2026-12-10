import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';

// The ✕, as the app's popup (Dialog) draws it: a quiet 32px button, grey, with a soft grey
// square that grows in behind it while pointed at or focused, and darkens while pressed.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A popup drawn in place rather than over the window, so a demo shows it open, as the
// app's popup (Dialog) draws it: a white panel, 560px wide, or 420px with narrow, with a
// faint edge, a soft shadow and 10px corners; its title in 14px semibold near-black over
// its description in 13px grey, 20px in from its edges; and the ✕ in its top right
// corner, which calls onClose. Then its body (children): its fields and its buttons.
interface PanelFrameProps {
  title: string;
  description: ReactNode;
  narrow?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function PanelFrame({ title, description, narrow = false, onClose, children }: PanelFrameProps) {
  function handleClose() {
    onClose();
  }

  return (
    <section
      aria-label={title}
      className={`relative flex max-w-full flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover ${narrow ? 'w-[420px]' : 'w-[560px]'}`}
    >
      <button type="button" tabIndex={-1} onClick={handleClose} aria-label="Close dialog" title="Close (Esc)" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
        <X size={16} aria-hidden="true" />
      </button>
      <div className="flex shrink-0 flex-col gap-1 p-5 pr-12">
        <h3 className="text-body font-semibold text-foreground">{title}</h3>
        <p className="text-control text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}
