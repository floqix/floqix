import { useEffect, useRef } from 'react';
import { ArrowLeft } from '@mynaui/icons-react';

// The way back from a skill's page to the list (label, such as Skills or Collapse):
// a quiet button with an arrow. With focusOnOpen, as when you opened the page, it takes
// the focus as it appears, without scrolling the review.
interface BackButtonProps {
  label: string;
  focusOnOpen: boolean;
  onBack: () => void;
}

export function BackButton({ label, focusOnOpen, onBack }: BackButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusOnOpen) ref.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);

  function handleClick() {
    onBack();
  }

  return (
    <button
      type="button"
      ref={ref}
      onClick={handleClick}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
