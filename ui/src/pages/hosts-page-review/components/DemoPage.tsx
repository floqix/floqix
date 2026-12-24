import type { ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';

// The Hosts page of a demo, in a frame as tall as the app's window: the Tasks page's top,
// its heading, a line that says only what needs you, the search and the one main button, and
// under it the option's own list of hosts (children). Over the frame are the demo's own
// controls: with only the local machine, as everyone starts, with or without CPU and memory
// (measuring), which the app doesn't measure on a host yet, and from the start. Under it is
// what a click would have done.
//
// The page sits in the app's column, 48rem at most, and a panel (panel) goes beside it, as on
// the Skills page, or in a narrow window in its place.
interface DemoPageProps {
  demo: DemoHosts;
  hint: string;
  query: string;
  onQueryChange: (query: string) => void;
  measuring?: boolean;
  onMeasuringChange?: (measuring: boolean) => void;
  panel?: ReactNode;
  children: ReactNode;
}

export function DemoPage({ demo, hint, query, onQueryChange, measuring, onMeasuringChange, panel, children }: DemoPageProps) {
  function handleOnlyLocal() {
    demo.onlyLocal();
  }

  function handleStartOver() {
    onQueryChange('');
    demo.startOver();
  }

  function handleMeasuring() {
    onMeasuringChange?.(!measuring);
  }

  function handleAdd() {
    demo.say('Opens Add a container or host.');
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        <p className="min-w-60 flex-1 text-small text-muted-foreground">{hint}</p>
        {onMeasuringChange && (
          <button type="button" onClick={handleMeasuring} className={PageButtons.SECONDARY_SM}>
            {measuring ? 'Without CPU and memory' : 'With CPU and memory'}
          </button>
        )}
        <button type="button" onClick={handleOnlyLocal} className={PageButtons.SECONDARY_SM}>
          Only the local machine
        </button>
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
      </div>
      <div className="@container flex h-[540px] overflow-hidden rounded-[12px] border border-border bg-background">
        <div className={`flex min-w-0 flex-1 flex-col ${panel ? '@max-2xl:hidden' : ''}`}>
          <header className="centre-column flex items-start justify-between gap-4 px-6 pt-6 pb-4">
            <div className="flex min-w-0 flex-col gap-1">
              <h4 className="text-heading text-foreground">Hosts</h4>
              <p className="text-control text-pretty text-muted-foreground">{HostWords.summary(demo.all())}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {demo.all().length > 1 && <ToolbarSearch label="Search hosts" query={query} onQueryChange={onQueryChange} />}
              <button type="button" onClick={handleAdd} className={PageButtons.PRIMARY_SM}>
                Add
              </button>
            </div>
          </header>
          {children}
        </div>
        {panel}
      </div>
      <p aria-live="polite" className="h-4 text-small text-muted-foreground">
        {demo.said()}
      </p>
    </div>
  );
}
