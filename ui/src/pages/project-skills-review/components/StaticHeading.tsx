import type { ReactNode } from 'react';

// A quiet line over a group of skills that doesn't fold: an icon (icon), the group's
// name (label), and after it in fainter grey what else to say (count).
interface StaticHeadingProps {
  icon?: ReactNode;
  label: string;
  count?: string;
}

export function StaticHeading({ icon, label, count }: StaticHeadingProps) {
  return (
    <h5 className="flex h-8 min-w-0 items-center gap-1.5 px-2 text-small font-medium text-muted-foreground">
      {icon}
      <span className="truncate">{label}</span>
      {count && <span className="shrink-0 font-normal text-passive">{count}</span>}
    </h5>
  );
}
