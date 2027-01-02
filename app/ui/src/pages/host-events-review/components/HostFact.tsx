import type { ReactNode } from 'react';

// One of the facts under a host's name on its page, as the app draws them (see HostFacts): its name
// (name) in 12px grey over what it is (children), in a column as wide as the others'.
interface HostFactProps {
  name: string;
  children: ReactNode;
}

export function HostFact({ name, children }: HostFactProps) {
  return (
    <div className="flex w-44 shrink-0 flex-col gap-1">
      <dt className="text-small text-muted-foreground">{name}</dt>
      <dd className="flex min-h-6 items-center">{children}</dd>
    </div>
  );
}
