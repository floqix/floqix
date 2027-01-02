import type { ReactNode } from 'react';
import { HostIcon } from '@/components/hosts-page/components/HostIcon';
import { HostStatusCell } from '@/components/hosts-page/components/HostStatusCell';
import { HostVersionCell } from '@/components/hosts-page/components/HostVersionCell';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { HostFact } from './HostFact';

// The top of a host's page (host), as the app draws it (see HostPage and HostFacts): its kind, name
// and address, then its status and its version between two hairlines, with what an option puts beside
// those (children), such as another HostFact.
interface HostSummaryProps {
  host: DemoHost;
  children?: ReactNode;
}

export function HostSummary({ host, children }: HostSummaryProps) {
  const listing = host.listing();
  const { kind, name, where, status } = listing;

  function handleUpdate() {
    void host.update();
  }

  return (
    <>
      <header className="flex flex-col gap-1">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="flex h-[26px] items-center">
            <HostIcon kind={kind} large />
          </span>
          <h4 className="min-w-0 text-heading [overflow-wrap:anywhere] text-foreground">{name}</h4>
        </div>
        <p className="text-control text-muted-foreground [overflow-wrap:anywhere]">{where}</p>
      </header>
      <dl className="flex flex-wrap gap-y-3 border-y border-divider py-3">
        <HostFact name="Status">
          <HostStatusCell name={name} status={status} />
        </HostFact>
        <HostFact name="Version">
          <HostVersionCell listing={listing} onUpdate={handleUpdate} />
        </HostFact>
        {children}
      </dl>
    </>
  );
}
