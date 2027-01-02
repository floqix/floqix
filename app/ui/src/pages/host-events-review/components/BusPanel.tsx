import { useState } from 'react';
import { SidePanel } from '@/components/common/SidePanel';
import { OutdatedNote } from '@/components/hosts-page/components/host-page/components/OutdatedNote';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { EventsUnkept } from '../lib/eventsUnkept';
import { ListPlace } from '../lib/listPlace';
import { PanelEvent } from './PanelEvent';
import { PanelEventList } from './PanelEventList';

// The panel beside a host's page with what its event bus has received (host), read as the panel
// opens: a list of the events, or in its place, the one you clicked. Going back from that, the list
// is as you left it. Where the page hasn't room for both, the panel covers the page (covering; see
// SidePanel).
interface BusPanelProps {
  host: DemoHost;
  covering: boolean;
  onClose: () => void;
}

export function BusPanel({ host, covering, onClose }: BusPanelProps) {
  const readings = BusEventReadings.useBusEventReadings(host.keepsEvents(), host.readEvents);
  const [openId, setOpenId] = useState<string>();
  // The event that you've gone back from, whose row takes the focus.
  const [returnedId, setReturnedId] = useState<string>();
  const openEvent = readings.find(openId);
  const place = ListPlace.useListPlace(openEvent === undefined);
  const { said, update } = host.listing();

  function handleUpdate() {
    void host.update();
  }

  function handleOpen(id: string, row: Element) {
    place.leave(row);
    setOpenId(id);
  }

  function handleBack() {
    setReturnedId(openId);
    setOpenId(undefined);
  }

  return (
    <SidePanel title="Event bus" subtitle={`On ${host.nameInSentence()}`} storageKey="host-events-review-panel-width" covering={covering} onClose={onClose}>
      {!host.keepsEvents() && (
        <p className="text-control text-pretty text-muted-foreground">
          <OutdatedNote unsaid={new EventsUnkept()} version={said?.version} update={update} onUpdate={handleUpdate} />
        </p>
      )}
      {host.keepsEvents() && !openEvent && <PanelEventList host={host} readings={readings} returnedId={returnedId} onOpen={handleOpen} />}
      {openEvent && <PanelEvent event={openEvent} onBack={handleBack} />}
    </SidePanel>
  );
}
