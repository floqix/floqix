import type { ComponentProps } from 'react';

// The small grey button beside a host's status on the Hosts page, which puts what's wrong there
// right, as the page's own do (see HostStatusCell). It takes any prop a button takes, so a menu
// can open from it.
interface FixButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'style'> {
  label: string;
}

export function FixButton({ label, children, ...props }: FixButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active"
    >
      {children}
    </button>
  );
}
