import type { ReactNode } from 'react';

// A demo: what to try in it (hint), then the Skills page as it sits in the centre panel,
// in a card 560px tall that clips what's in it, so each option's panel, page or dialog
// stays inside its own demo. The card is a container, for what changes as it narrows.
interface DemoFrameProps {
  hint: string;
  children: ReactNode;
}

export function DemoFrame({ hint, children }: DemoFrameProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="@container relative h-[560px] overflow-hidden rounded-[12px] border border-border bg-background">{children}</div>
    </div>
  );
}
