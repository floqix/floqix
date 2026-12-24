import type { KeyboardEvent, ReactNode } from 'react';
import { X } from '@mynaui/icons-react';

// The ✕, as the app's dialog (Dialog) draws it: a quiet 32px button, grey, with a soft grey
// square that grows in behind it while pointed at or focused, and darkens while pressed.
// Kept whole for Tailwind to find.
const QUIET_BUTTON =
  'absolute top-3 right-3 z-10 isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A dialog over a demo's window, drawn as the app's own (Dialog), which would cover the
// whole page: the window dimmed under it, and in its middle the white panel, 560px wide, or
// with width="wide" 720px, with its title over its description and what it holds
// (children). Its ✕ and Escape close it (onClose).
interface DemoDialogProps {
  title: string;
  description: string;
  width?: 'normal' | 'wide';
  onClose: () => void;
  children: ReactNode;
}

export function DemoDialog({ title, description, width = 'normal', onClose, children }: DemoDialogProps) {
  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') onClose();
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center p-3">
      <div aria-hidden="true" className="absolute inset-0 animate-in bg-scrim backdrop-blur-[1px] duration-80 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0" />
      <section
        aria-label={title}
        onKeyDown={handleKeyDown}
        className={`relative flex max-h-full max-w-full animate-in flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] zoom-in-95 fade-in-0 motion-reduce:animate-none ${width === 'wide' ? 'w-[720px]' : 'w-[560px]'}`}
      >
        <button type="button" onClick={handleClose} aria-label="Close dialog" title="Close (Esc)" className={QUIET_BUTTON}>
          <X size={16} aria-hidden="true" />
        </button>
        <div className="flex shrink-0 flex-col gap-1 p-5 pr-12">
          <h4 className="text-body font-semibold text-foreground">{title}</h4>
          <p className="text-control text-muted-foreground">{description}</p>
        </div>
        {children}
      </section>
    </div>
  );
}
