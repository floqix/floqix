import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from '@mynaui/icons-react';

// The ✕, as the app's popup (Dialog) draws it: a quiet 32px button, grey, with a soft grey
// square that grows in behind it while pointed at or focused, and darkens while pressed.
// Kept whole for Tailwind to find.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A popup in a demo's window, drawn as the app's own (Dialog) draws one: its title in 14px
// semibold near-black, the ✕ in its top right corner, and what it holds (children).
// PopupLayer draws the panel it sits in. It takes the focus as it opens, so that Escape,
// which closes it as the ✕ does (onClose), works from the start.
interface DemoPopupProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function DemoPopup({ title, onClose, children }: DemoPopupProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true });
  }, []);

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    <section ref={sectionRef} aria-label={title} tabIndex={-1} onKeyDown={handleKeyDown} className="flex min-h-0 flex-col outline-none">
      <button type="button" tabIndex={-1} onClick={handleClose} aria-label="Close dialog" title="Close (Esc)" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
        <X size={16} aria-hidden="true" />
      </button>
      <h4 className="shrink-0 p-5 pr-12 pb-4 text-body font-semibold text-foreground">{title}</h4>
      {children}
    </section>
  );
}
