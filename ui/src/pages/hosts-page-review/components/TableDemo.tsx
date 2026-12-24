import { useState } from 'react';
import { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import { DemoPage } from './DemoPage';
import { HostActions } from './HostActions';
import { HostIcon } from './HostIcon';
import { HostPanel } from './HostPanel';
import { HostStatus } from './HostStatus';
import { SessionCounts } from './SessionCounts';
import { UsageMeter } from './UsageMeter';

// Option A: a row to a host, as the Tasks page has one to a task, and a panel beside the
// table for the host whose name you click.
export function TableDemo() {
  const demo = DemoHosts.useDemoHosts();
  const [query, setQuery] = useState('');
  const [measuring, setMeasuring] = useState(true);
  const [openId, setOpenId] = useState<number | null>(null);
  const shown = demo.all().filter((host) => HostWords.matches(host, query));
  const open = shown.find((host) => host.id === openId);

  return (
    <DemoPage
      demo={demo}
      hint="Click a host's name for its sessions, Retry or Sign in in its Status, or its ⋮."
      query={query}
      onQueryChange={setQuery}
      measuring={measuring}
      onMeasuringChange={setMeasuring}
      panel={open && <HostPanel host={open} demo={demo} measuring={measuring} onClose={() => setOpenId(null)} />}
    >
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <div className="centre-column @container px-6 pb-6">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col />
              <col className="w-36" />
              <col className="w-28 @max-md:w-0" />
              {measuring && <col className="w-20 @max-[600px]:w-0" />}
              {measuring && <col className="w-28 @max-[600px]:w-0" />}
              <col className="w-8" />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-background">
              <tr className="h-9 border-b border-border text-small text-muted-foreground">
                <th className="pl-1.5 font-normal">Name</th>
                <th className="pl-1.5 font-normal">Status</th>
                <th className="overflow-hidden pl-1.5 font-normal @max-md:invisible">Sessions</th>
                {measuring && <th className="overflow-hidden pl-1.5 font-normal @max-[600px]:invisible">CPU</th>}
                {measuring && <th className="overflow-hidden pl-1.5 font-normal @max-[600px]:invisible">Memory</th>}
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((host) => {
                const measured = HostWords.measured(host);
                return (
                  <tr key={host.id} className={`h-13 border-b border-divider ${host.id === openId ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
                    <td className="pr-3 pl-1.5">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <HostIcon kind={host.kind} />
                        <span className="flex min-w-0 flex-col">
                          <button
                            type="button"
                            aria-expanded={host.id === openId}
                            onClick={() => setOpenId(host.id === openId ? null : host.id)}
                            className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
                          >
                            {host.name}
                          </button>
                          <span className="truncate text-caption text-muted-foreground">{HostWords.where(host)}</span>
                        </span>
                      </span>
                    </td>
                    <td className="pl-1.5">
                      <HostStatus host={host} onFix={(each) => demo.fix(each)} />
                    </td>
                    <td className="overflow-hidden pl-1 @max-md:invisible">
                      {host.status === 'offline' ? <span className="pl-0.5 text-small text-passive">–</span> : <SessionCounts sessions={host.sessions} />}
                    </td>
                    {measuring && (
                      <td className="overflow-hidden pr-3 pl-1.5 @max-[600px]:invisible">
                        <UsageMeter label="CPU" percent={measured ? host.cpu : undefined} figure={`${host.cpu}%`} />
                      </td>
                    )}
                    {measuring && (
                      <td className="overflow-hidden pr-3 pl-1.5 @max-[600px]:invisible">
                        <UsageMeter
                          label="Memory"
                          percent={measured ? (100 * host.memory.used) / host.memory.total : undefined}
                          figure={`${Math.round(host.memory.used)} of ${host.memory.total} GB`}
                        />
                      </td>
                    )}
                    <td>
                      <span className="flex justify-center">
                        <HostActions host={host} demo={demo} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DemoPage>
  );
}
