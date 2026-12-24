import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { X } from '@mynaui/icons-react';

// A dialog over a demo's small window, drawn as the app's wide one is over the app's (see
// Dialog, whose look and motion these classes are), rather than the app's own, which would
// open over the whole review and hide the other options. The ✕, Escape or a click outside
// it close it (onClose).
interface DemoDialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function DemoDialog({ title, onClose, children }: DemoDialogProps) {
  const titleId = useId();

  function handleClose() {
    onClose();
  }

  // Escape in an open menu closes only the menu, which has then taken the key.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    <div className="absolute inset-0 z-40 select-text">
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="absolute inset-0 animate-in bg-scrim backdrop-blur-[1px] duration-80 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0"
      />
      <div
        role="dialog"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
        className="absolute top-1/2 left-1/2 flex max-h-[calc(100%-32px)] w-[min(560px,calc(100%-24px))] -translate-x-1/2 -translate-y-1/2 animate-in flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 zoom-in-95 motion-reduce:animate-none"
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={handleClose}
          aria-label="Close dialog"
          title="Close (Esc)"
          className="absolute top-3 right-3 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground"
        >
          <X size={16} aria-hidden="true" />
        </button>
        <div className="shrink-0 p-5 pr-12">
          <p id={titleId} className="text-body font-semibold text-foreground">
            {title}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
