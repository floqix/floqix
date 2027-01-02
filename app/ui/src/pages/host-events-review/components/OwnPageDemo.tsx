import { Activity, useState } from 'react';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { BusFact } from './BusFact';
import { BusPage } from './BusPage';
import { DemoFrame } from './DemoFrame';
import { DemoPage } from './DemoPage';
import { HealthCard } from './HealthCard';
import { HostBar } from './HostBar';
import { HostFact } from './HostFact';
import { HostSummary } from './HostSummary';

// Option C: the host's events on a page of their own, which a fact on the host's page opens.
export function OwnPageDemo() {
  return (
    <DemoFrame hint="Click the link under Event bus, then an event. The host's name, over that page, goes back.">
      {(host) => <HostPages host={host} />}
    </DemoFrame>
  );
}

// The host's page (host), or its event bus's, which takes its place. Once you're back from that one,
// the host's page is as you left it, and the link that opened the other has the focus again.
interface HostPagesProps {
  host: DemoHost;
}

function HostPages({ host }: HostPagesProps) {
  const [onBus, setOnBus] = useState(false);
  const [returned, setReturned] = useState(false);

  function handleShowEvents() {
    setOnBus(true);
  }

  function handleBack() {
    setOnBus(false);
    setReturned(true);
  }

  return (
    <>
      <Activity mode={onBus ? 'hidden' : 'visible'}>
        <DemoPage name={host.listing().name} bar={<HostBar host={host} />}>
          <HostSummary host={host}>
            <HostFact name="Event bus">
              <BusFact host={host} returned={returned} onShowEvents={handleShowEvents} />
            </HostFact>
          </HostSummary>
          <HealthCard host={host} />
        </DemoPage>
      </Activity>
      {onBus && <BusPage host={host} onBack={handleBack} />}
    </>
  );
}
