import { useState } from 'react';
import { DangerCircle } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { DemoFrame } from './DemoFrame';
import { EventsCard } from './EventsCard';
import { EventTablePage } from './EventTablePage';
import { HealthCard } from './HealthCard';
import { HostBar } from './HostBar';
import { HostSummary } from './HostSummary';

// Option B: the host's events on a tab of its page, beside Health.
export function TabsDemo() {
  return (
    <DemoFrame hint="Pick Events, click an event, and press Refresh.">
      {(host) => <TabsPage host={host} />}
    </DemoFrame>
  );
}

// The host's page (host), with two tabs under its status and version, as a project's page has under
// its name. It opens on Health, whose tab is marked while a check fails, and reads the events as you
// open theirs.
interface TabsPageProps {
  host: DemoHost;
}

function TabsPage({ host }: TabsPageProps) {
  const [tab, setTab] = useState('health');
  const onEvents = tab === 'events';
  const readings = BusEventReadings.useBusEventReadings(onEvents && host.keepsEvents(), host.readEvents);
  const fails = host.checks().some(({ state }) => state === SetupStepStates.FAILED);

  return (
    <EventTablePage name={host.listing().name} bar={<HostBar host={host} />} readings={readings} showsEvents={onEvents}>
      {({ openId, onToggle }) => (
        <>
          <HostSummary host={host} />
          <Tabs.Root value={tab} onValueChange={setTab} className="flex flex-col gap-5">
            <Tabs.List aria-label="About the host" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
              <Tabs.Trigger value="health" aria-label={fails ? 'Health, a check fails' : undefined} className={`px-3 ${TabStyles.TAB}`}>
                <span className="inline-flex items-center gap-1.5">
                  Health
                  {fails && <DangerCircle size={14} aria-hidden="true" className="shrink-0 text-destructive" />}
                </span>
              </Tabs.Trigger>
              <Tabs.Trigger value="events" className={`px-3 ${TabStyles.TAB}`}>
                Events
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="health" tabIndex={-1} className="outline-none">
              <HealthCard host={host} title="Health checks" />
            </Tabs.Content>
            <Tabs.Content value="events" tabIndex={-1} className="outline-none">
              <EventsCard title="Event bus" host={host} readings={readings} openId={openId} onToggle={onToggle} />
            </Tabs.Content>
          </Tabs.Root>
        </>
      )}
    </EventTablePage>
  );
}
