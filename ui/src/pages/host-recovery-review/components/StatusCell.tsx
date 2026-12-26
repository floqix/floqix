import type { ReactNode } from 'react';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { DemoStatus } from '../lib/demoStatus';

// Whether Claude can work on a host, as the Hosts page's Status column has it: a dot, its word,
// and what puts it right after them (children).
interface StatusCellProps {
  host: DemoHost;
  children?: ReactNode;
}

export function StatusCell({ host, children }: StatusCellProps) {
  const { words, dot } = DemoStatus.of(host);

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{words}</span>
      {children}
    </span>
  );
}
