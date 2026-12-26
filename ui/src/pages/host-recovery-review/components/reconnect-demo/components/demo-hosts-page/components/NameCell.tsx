import type { ReactNode } from 'react';

// A host's icon, and its name over its kind and address (where), as the Hosts page has them.
interface NameCellProps {
  icon: ReactNode;
  name: string;
  where: string;
}

export function NameCell({ icon, name, where }: NameCellProps) {
  return (
    <td className="pr-3 pl-1.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-muted-foreground">{icon}</span>
        <span className="flex min-w-0 flex-col items-start">
          <span className="max-w-full truncate text-control font-medium text-foreground">{name}</span>
          <span className="max-w-full truncate text-caption text-muted-foreground">{where}</span>
        </span>
      </span>
    </td>
  );
}
