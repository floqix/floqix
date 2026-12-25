import type { ReactNode } from 'react';

// A section of a skill's details, as SidePanelSection draws one: a small grey title over
// what it says (children).
interface DetailsSectionProps {
  title: string;
  children: ReactNode;
}

export function DetailsSection({ title, children }: DetailsSectionProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <h6 className="text-small font-medium text-muted-foreground">{title}</h6>
      {children}
    </section>
  );
}
