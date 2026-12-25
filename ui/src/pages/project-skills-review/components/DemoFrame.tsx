import type { ReactNode } from 'react';

// A demo: what to try in it (hint), then a copy of the Skills page with its title, the
// line under it, what the option puts beside the title (toolbar) and what it draws under
// the tabs (children), and beside them the details that are open (panel). Where there's
// no room for both, the details take the list's place until they're closed, as on the
// page.
interface DemoFrameProps {
  hint: string;
  line?: string;
  toolbar?: ReactNode;
  children: ReactNode;
  panel?: ReactNode;
}

export function DemoFrame({ hint, line = "Skills you've found on your local machine, and those in your projects' .claude/skills.", toolbar, children, panel }: DemoFrameProps) {
  return (
    <div className="@container/demo flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="flex h-[600px] overflow-hidden rounded-[12px] border border-border bg-background">
        <div className={`min-w-0 flex-1 overflow-y-auto px-4 pt-6 pb-6 [scrollbar-width:thin] ${panel ? 'hidden @min-[44rem]/demo:block' : ''}`}>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 px-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h4 className="text-heading text-foreground">Skills</h4>
                <p className="text-control text-pretty text-muted-foreground">{line}</p>
              </div>
              {toolbar}
            </div>
            <div aria-hidden="true" className="mx-2 grid w-fit grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
              <span className="flex h-7 items-center justify-center rounded-md bg-card px-3 text-control font-medium text-foreground shadow-elevation-sm">Skills</span>
              <span className="flex h-7 items-center justify-center rounded-md px-3 text-control font-medium text-muted-foreground">MCP servers</span>
            </div>
            <div className="flex flex-col gap-4">{children}</div>
          </div>
        </div>
        {panel && <div className="w-full shrink-0 overflow-y-auto border-border [scrollbar-width:thin] @min-[44rem]/demo:w-[340px] @min-[44rem]/demo:border-l">{panel}</div>}
      </div>
    </div>
  );
}
