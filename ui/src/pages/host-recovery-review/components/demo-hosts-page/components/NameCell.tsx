import type { ReactNode } from 'react';

// A host's icon, and its name over its kind and address, as the Hosts page has them. Where the
// option has a panel, the name opens and closes it (open, onToggle).
interface NameCellProps {
  icon: ReactNode;
  name: string;
  where: string;
  open?: boolean;
  onToggle?: () => void;
}

export function NameCell({ icon, name, where, open = false, onToggle }: NameCellProps) {
  function handleToggle() {
    onToggle?.();
  }

  return (
    <td className="pr-3 pl-1.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-muted-foreground">{icon}</span>
        <span className="flex min-w-0 flex-col items-start">
          {onToggle ? (
            <button
              type="button"
              aria-expanded={open}
              onClick={handleToggle}
              className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
            >
              {name}
            </button>
          ) : (
            <span className="max-w-full truncate text-control font-medium text-foreground">{name}</span>
          )}
          <span className="max-w-full truncate text-caption text-muted-foreground">{where}</span>
        </span>
      </span>
    </td>
  );
}
