import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from '@mynaui/icons-react';

// The ✕, as the app's dialogs (Dialog) draw it: a quiet 32px button, grey, with a soft grey
// square that grows in behind it while pointed at or focused, and darkens while pressed.
// Kept whole for Tailwind to find.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A dialog in a demo, in place rather than over the page, drawn as the app's own (Dialog)
// are: a white panel with a faint edge, a soft shadow and 10px corners, its title in
// 14px semibold near-black, the ✕ in its top right corner, and what it holds (children).
// It fades in and grows from 95% over 120ms. One you open takes the focus (startFocused),
// so that Escape, which closes it as the ✕ does (onClose), works from the start.
interface DemoDialogProps {
  title: string;
  startFocused: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function DemoDialog({ title, startFocused, onClose, children }: DemoDialogProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (startFocused) sectionRef.current?.focus({ preventScroll: true });
  }, [startFocused]);

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="relative flex animate-in flex-col rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none zoom-in-95 fade-in-0 motion-reduce:animate-none"
    >
      <button type="button" tabIndex={-1} onClick={handleClose} aria-label="Close dialog" title="Close (Esc)" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
        <X size={16} aria-hidden="true" />
      </button>
      <h4 className="p-5 pr-12 pb-4 text-body font-semibold text-foreground">{title}</h4>
      {children}
    </section>
  );
}
