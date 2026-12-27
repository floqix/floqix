import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { BusEventListing } from '@/lib/bridge';
import { EventTime } from '../../lib/eventTime';
import { MetadataBox } from './components/MetadataBox';

// The panel beside the Events tab's table, for the event you clicked (event): its type, its status,
// when it was received and removed, and its metadata as JSON. Where the page hasn't room for both,
// it covers the table (covering; see SidePanel).
interface EventPanelProps {
  event: BusEventListing;
  covering: boolean;
  onClose: () => void;
}

export function EventPanel({ event, covering, onClose }: EventPanelProps) {
  const { type, onBus, receivedAt, removedAt, metadata } = event;

  return (
    <SidePanel title={type} subtitle={onBus ? 'On the bus' : 'Removed'} storageKey="event-panel-width" covering={covering} onClose={onClose}>
      <SidePanelSection title="Received">
        <p className="text-control text-foreground tabular-nums">{EventTime.dateAndTime(receivedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Removed">
        <p className="text-control text-foreground tabular-nums">{removedAt === undefined ? EventTime.noRemoval(onBus) : EventTime.dateAndTime(removedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Metadata">
        <MetadataBox metadata={metadata} />
      </SidePanelSection>
    </SidePanel>
  );
}
