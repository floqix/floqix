import type { ReactNode } from 'react';

// The small grey button after a host's status, which puts what's wrong there right, as the Hosts
// page's own do (see HostStatusCell), with its words (children), named label for screen readers.
interface FixButtonProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
}

export function FixButton({ label, onClick, children }: FixButtonProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
    >
      {children}
    </button>
  );
}
