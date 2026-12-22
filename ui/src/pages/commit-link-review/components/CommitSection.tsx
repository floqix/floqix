import type { ReactNode } from 'react';

// A part of the side panel's list of commits: its caption (title) with how many there
// are (count), what an option puts at the caption's end (aside), and the commits' lines
// (children), each in a list item.
//
// Its look, as the app's Commits: the caption in 12px medium grey, 8px in, with the
// count's figures lined up; the lines straight under it.
interface CommitSectionProps {
  title: string;
  count: number;
  aside?: ReactNode;
  children: ReactNode;
}

export function CommitSection({ title, count, aside, children }: CommitSectionProps) {
  return (
    <section className="flex flex-col gap-1">
      <div className="flex min-h-4 items-center justify-between gap-2 px-2">
        <h3 className="text-small font-medium text-muted-foreground">
          {title} <span className="tabular-nums">{count}</span>
        </h3>
        {aside}
      </div>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}
