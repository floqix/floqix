import type { ReactNode } from 'react';

// Words (children) that show whole or not at all: where there's too little room for them
// on their line, they go, rather than be cut short, and leave the room they had. Screen
// readers read them either way.
//
// How: the words wrap under an empty first item when they don't fit beside it, and only
// the first line shows.
interface WholeWordsProps {
  children: ReactNode;
}

export function WholeWords({ children }: WholeWordsProps) {
  return (
    <p className="flex h-4 min-w-0 flex-wrap content-start overflow-hidden text-small text-muted-foreground">
      <span aria-hidden="true" className="h-4 w-0" />
      <span className="whitespace-nowrap">{children}</span>
    </p>
  );
}
