import type { ReactNode } from 'react';

// A part of what an MCP server's or a plugin's page says of it, in its Details tab (title), such as
// its status or its tools, with what it says of that (children). They follow each other down the
// tab, parted by hairlines.
//
// Its look is a group's on a host's page (see HostPage): its title in 13px grey, in a column of 9rem
// at the left, or over what it says in a narrow page, 12px above and below.
interface DetailSectionProps {
  title: string;
  children: ReactNode;
}

export function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section aria-label={title} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-divider pb-3 first:pt-1 not-first:pt-3 not-last:border-b @max-lg:grid-cols-1">
      <h2 className="text-control text-muted-foreground">{title}</h2>
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </section>
  );
}
