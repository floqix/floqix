import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowLeft, X } from '@mynaui/icons-react';

// The ✕ and the back arrow, as the app's popup (Dialog) draws them: quiet 32px buttons,
// grey, with a soft grey square that grows in behind them while pointed at or focused, and
// darkens while pressed. Kept whole for Tailwind to find.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A popup in a demo's window, drawn as the app's own (Dialog) draws one 560px wide: its
// title in 14px semibold near-black over its description in 13px grey, a back arrow before
// the title when there's a step to go back to (onBack), which Escape takes too, and the ✕
// in its top right corner (onClose). Then what it holds (children). PopupLayer draws the
// panel it sits in, which stays as the popup goes from step to step. A click in it takes
// the focus, and so does a step that opens as what you pressed goes, unless something in
// it does, so that Escape works from anywhere in it.
interface DemoPopupProps {
  title: string;
  description: string;
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function DemoPopup({ title, description, onBack, onClose, children }: DemoPopupProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // Only after a press, so that no demo takes the focus as the page opens.
  useEffect(() => {
    if (document.activeElement === document.body && navigator.userActivation.isActive) sectionRef.current?.focus({ preventScroll: true });
  }, []);

  function handleBack() {
    onBack?.();
  }

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    if (onBack) onBack();
    else onClose();
  }

  return (
    <section ref={sectionRef} aria-label={title} tabIndex={-1} onKeyDown={handleKeyDown} className="flex min-h-0 flex-col outline-none">
      <button type="button" tabIndex={-1} onClick={handleClose} aria-label="Close dialog" title="Close" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
        <X size={16} aria-hidden="true" />
      </button>
      <div className="flex shrink-0 flex-col gap-1 p-5 pr-12 pb-4">
        <div className="flex min-w-0 items-center">
          {onBack && (
            <button type="button" tabIndex={-1} onClick={handleBack} aria-label="Back" title="Back (Esc)" className={`relative -my-1.5 -ml-2 ${QUIET_BUTTON}`}>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          )}
          <h4 className="min-w-0 text-body font-semibold text-foreground">{title}</h4>
        </div>
        <p className="text-control text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}
