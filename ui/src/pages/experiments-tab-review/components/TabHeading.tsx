import type { ReactNode } from 'react';

// The top of a tab on the demos' Settings page: its title, and what it's for in grey
// under it (children), as the Updates tab draws its own: 14px medium over 13px grey, 16px
// in, so the words line up with those of the rows on the card under it.
interface TabHeadingProps {
  title: string;
  children: ReactNode;
}

export function TabHeading({ title, children }: TabHeadingProps) {
  return (
    <div className="flex flex-col gap-1 px-4">
      <h2 className="text-label font-medium text-foreground">{title}</h2>
      <p className="text-control text-pretty text-muted-foreground">{children}</p>
    </div>
  );
}
