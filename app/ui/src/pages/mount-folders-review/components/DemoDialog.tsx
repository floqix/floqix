import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowLeft, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// A dialog over a demo, drawn as the app's is over its window (see Dialog), which would open over
// the whole review. Its ✕ closes it (onClose), as Escape and a click outside do, unless there's a
// step before the one it's on (onBack): then they go back to it, as the arrow before its title does.
// On each step (step) the first field or button takes the focus, once you've used the demo
// (takesFocus). It's the app's wide dialog, 560px.
interface DemoDialogProps {
  title: string;
  description?: string;
  step: string;
  takesFocus: boolean;
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function DemoDialog({ title, description, step, takesFocus, onBack, onClose, children }: DemoDialogProps) {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (takesFocus) bodyRef.current?.querySelector<HTMLElement>('input:not([readonly]), button:not([disabled])')?.focus({ preventScroll: true });
  }, [step]);

  function goBack() {
    if (onBack) onBack();
    else onClose();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    goBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="absolute inset-0 z-30 flex items-center justify-center bg-scrim p-3">
      <button type="button" aria-label="Close dialog" tabIndex={-1} onClick={goBack} className="absolute inset-0 cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-full w-full max-w-[560px] flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover"
      >
        <div className="flex shrink-0 flex-col gap-1 p-5 pr-12 pb-3 wrap-anywhere">
          <div className="flex min-w-0 items-center gap-1">
            {onBack && (
              <span className="-my-1 -ml-1.5 flex">
                <IconButton label="Back" title="Back (Esc)" onClick={onBack}>
                  <ArrowLeft size={16} aria-hidden="true" />
                </IconButton>
              </span>
            )}
            <h3 id={titleId} className="min-w-0 text-body font-semibold">
              {title}
            </h3>
          </div>
          {description && <p className="text-control text-pretty text-muted-foreground">{description}</p>}
        </div>
        <span className="absolute top-4 right-4">
          <IconButton label="Close dialog" title="Close" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </span>
        <div ref={bodyRef} className="flex min-h-0 flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
