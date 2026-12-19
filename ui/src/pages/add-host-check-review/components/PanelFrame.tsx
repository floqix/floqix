import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { X } from '@mynaui/icons-react';
import { ReducedMotion } from '../lib/reducedMotion';

// How long the panel takes to close, in ms, as Dialog's does.
const CLOSE_MS = 70;

// The ✕, as the app's popup (Dialog) draws it: a quiet 32px button, grey, with a soft grey
// square that grows in behind it while pointed at or focused, and darkens while pressed.
// While disabled, it fades to half and takes no clicks.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A popup drawn in a demo's window rather than over the app, as the app's popup (Dialog)
// draws it: a white panel, 560px wide, or 420px with narrow, as tall as its window lets
// it be, with a faint edge, a soft shadow and 10px corners; its title in 14px semibold
// near-black over its description in 13px grey, 20px in from its edges; and the ✕ in its
// top right corner. Then its body (children): its fields and its buttons. edge is drawn
// along its top edge, over everything, such as a bar for how far something has got.
//
// It comes in as Dialog's panel does, fading in and growing from 95% over 120ms; while
// closing, it fades out and shrinks to 95% over 70ms and stays out, then calls onClosed.
// Under reduced motion it does neither, as Dialog doesn't, and closes at once. The ✕ and
// Escape call onClose, unless closeDisabled. ref is the panel, for a demo to find what's
// in it.
interface PanelFrameProps {
  ref?: Ref<HTMLElement>;
  title: string;
  description: ReactNode;
  narrow?: boolean;
  closing?: boolean;
  closeDisabled?: boolean;
  edge?: ReactNode;
  onClose: () => void;
  onClosed?: () => void;
  children: ReactNode;
}

export function PanelFrame({
  ref,
  title,
  description,
  narrow = false,
  closing = false,
  closeDisabled = false,
  edge,
  onClose,
  onClosed,
  children,
}: PanelFrameProps) {
  // The latest onClosed, for the close to call once it's over.
  const closed = useRef(onClosed);

  useLayoutEffect(() => {
    closed.current = onClosed;
  });

  useEffect(() => {
    if (!closing) return undefined;
    const timer = window.setTimeout(() => closed.current?.(), ReducedMotion.now() ? 0 : CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || closeDisabled) return;
    event.preventDefault();
    onClose();
  }

  return (
    <section
      ref={ref}
      aria-label={title}
      onKeyDown={handleKeyDown}
      className={[
        'relative flex max-h-full max-w-full flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover',
        narrow ? 'w-[420px]' : 'w-[560px]',
        closing
          ? 'animate-out fade-out-0 zoom-out-95 duration-70 ease-[cubic-bezier(0.4,0,1,1)] fill-mode-forwards motion-reduce:animate-none'
          : 'animate-in fade-in-0 zoom-in-95 duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none',
      ].join(' ')}
    >
      {edge}
      <button
        type="button"
        tabIndex={-1}
        disabled={closeDisabled}
        onClick={handleClose}
        aria-label="Close dialog"
        title="Close (Esc)"
        className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}
      >
        <X size={16} aria-hidden="true" />
      </button>
      <div className="flex shrink-0 flex-col gap-1 p-5 pr-12">
        <h3 className="text-body font-semibold text-foreground">{title}</h3>
        <div className="text-control text-muted-foreground">{description}</div>
      </div>
      {children}
    </section>
  );
}
