import { useState } from 'react';
import { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import { DemoPage } from './DemoPage';
import { HostActions } from './HostActions';
import { HostIcon } from './HostIcon';
import { HostStatus } from './HostStatus';
import { SessionCounts } from './SessionCounts';
import { UsageMeter } from './UsageMeter';

// Option B: a card to a host, two to a row, as Portainer's Home has them.
export function CardsDemo() {
  const demo = DemoHosts.useDemoHosts();
  const [query, setQuery] = useState('');
  const [measuring, setMeasuring] = useState(true);
  const shown = demo.all().filter((host) => HostWords.matches(host, query));

  return (
    <DemoPage
      demo={demo}
      hint="Everything on a card is there at once: Retry, Sign in and the ⋮ are on it."
      query={query}
      onQueryChange={setQuery}
      measuring={measuring}
      onMeasuringChange={setMeasuring}
    >
      <div className="centre-column grid min-h-0 flex-1 auto-rows-max grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3 overflow-y-auto px-6 pb-6 [scrollbar-width:thin]">
        {shown.map((host) => {
          const measured = HostWords.measured(host);
          return (
            <article key={host.id} className="flex flex-col gap-3 rounded-[12px] border border-border bg-card p-4">
              <header className="flex items-start gap-2.5">
                <span className="pt-0.5">
                  <HostIcon kind={host.kind} />
                </span>
                <span className="min-w-0 flex-1">
                  <h5 className="truncate text-control font-medium text-foreground">{host.name}</h5>
                  <p className="truncate text-caption text-muted-foreground">{HostWords.where(host)}</p>
                </span>
                <HostActions host={host} demo={demo} />
              </header>
              <div className="flex h-6 items-center justify-between gap-2">
                <HostStatus host={host} onFix={(each) => demo.fix(each)} />
                {host.status !== 'offline' && <SessionCounts sessions={host.sessions} />}
              </div>
              {measuring && (
                <div className="grid h-6 grid-cols-2 items-center gap-4">
                  <UsageMeter label="CPU" percent={measured ? host.cpu : undefined} figure={`${host.cpu}% CPU`} />
                  <UsageMeter
                    label="Memory"
                    percent={measured ? (100 * host.memory.used) / host.memory.total : undefined}
                    figure={`${Math.round(host.memory.used)} of ${host.memory.total} GB`}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </DemoPage>
  );
}
