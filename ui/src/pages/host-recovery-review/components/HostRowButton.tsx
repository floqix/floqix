import type { ComponentProps } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';

// The row of the host that failed, over its projects in the demo's sidebar, as the app has one
// while it can't reach a host (see HostRow): a warning triangle, the host's name (name), and at
// its end what a click does, or what's going on meanwhile (state), when it takes none. label
// says both for screen readers. It takes any prop a button takes, so a menu can open from it.
interface HostRowButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'style' | 'name'> {
  label: string;
  name: string;
  state: string;
}

export function HostRowButton({ label, name, state, ...props }: HostRowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="flex h-9 w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-label text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-muted-foreground data-[state=open]:bg-interactive-active"
    >
      <DangerTriangle size={14} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 truncate">{name}</span>
      <span className="ml-auto shrink-0 text-small">{state}</span>
    </button>
  );
}
