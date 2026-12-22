import type { ReactNode } from 'react';
import { ColumnArea } from '@/lib/columnArea';
import { DemoCentre } from '../lib/demoCentre';

// The Skills page as a demo draws it, in a frame the size of the app's centre panel:
// "Skills", the line under it (subtitle) and the page's buttons at its right (toolbar),
// then what the option lists under them (children), in the page's column, which scrolls
// and stays where it is as the details of what's picked (details) open beside it, as on
// the Skills page.
//
// Its look is the Skills page's (see SkillsPage): the title in 21px semibold with a line
// in 13px grey under it, the buttons at the title's height, the list at most 768px wide;
// in a 560px frame with the hairline edge and 10px corners.
interface DemoPageProps {
  subtitle: string;
  toolbar: ReactNode;
  details: ReactNode;
  children: ReactNode;
}

export function DemoPage({ subtitle, toolbar, details, children }: DemoPageProps) {
  return (
    <div ref={DemoCentre.ref} className="flex h-[560px] min-h-0 overflow-hidden rounded-[10px] border border-border bg-background">
      <div
        ref={ColumnArea.ref}
        className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="centre-column flex flex-col gap-6 px-4 pt-6 pb-8">
          <header className="flex items-start justify-between gap-4 px-2">
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-heading text-foreground">Skills</p>
              <p className="text-control text-pretty text-muted-foreground">{subtitle}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">{toolbar}</div>
          </header>
          {children}
        </div>
      </div>
      {details}
    </div>
  );
}
