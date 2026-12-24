import type { ReactNode } from 'react';
import { ArrowLeft, X } from '@mynaui/icons-react';

// The quiet 32px button of the ✕ and the back arrow, as the app's popup draws them (see
// QUIET_BUTTON in Dialog): grey, with a soft grey square that grows in behind it while
// pointed at or focused, and darkens while pressed. Kept whole for Tailwind to find.
const QUIET_BUTTON =
  'isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// New project as a demo draws it, in place on the review's page rather than over the
// window, so the options can be seen side by side without opening anything: the app's
// popup at its width for New project, 560px, titled title, with description under it,
// then its step (children). It sits on the window's grey, as the popup sits over the
// window. With back, an arrow before the title goes back a step (onBack), and the ✕, which
// every popup has, puts the demo back on its first step (onClose), as closing and opening
// New project again would.
//
// Its look is the popup's (see Dialog): white, with a faint edge, a soft shadow and 10px
// corners; the title 14px semibold near-black over a 13px grey line, 20px in; the ✕ a quiet
// 32px button in the top right corner, and the arrow one 8px before the title.
interface DemoPopupProps {
  title: string;
  description: string;
  back?: boolean;
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function DemoPopup({ title, description, back = false, onBack, onClose, children }: DemoPopupProps) {
  function handleBack() {
    onBack?.();
  }

  function handleClose() {
    onClose();
  }

  return (
    <div className="flex justify-center rounded-[10px] bg-sidebar px-6 py-8">
      <div
        role="dialog"
        aria-label={title}
        className="relative flex w-[560px] max-w-full flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover"
      >
        <button type="button" onClick={handleClose} aria-label="Close dialog" title="Close" className={`absolute top-3 right-3 z-10 ${QUIET_BUTTON}`}>
          <X size={16} aria-hidden="true" />
        </button>
        <div className="flex shrink-0 flex-col gap-1 p-5 pr-12">
          {back ? (
            <div className="flex min-w-0 items-center">
              <button type="button" onClick={handleBack} aria-label="Back" title="Back" className={`relative -my-1.5 -ml-2 ${QUIET_BUTTON}`}>
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
              <h3 className="min-w-0 text-body font-semibold text-foreground">{title}</h3>
            </div>
          ) : (
            <h3 className="text-body font-semibold text-foreground">{title}</h3>
          )}
          <p className="text-control text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
