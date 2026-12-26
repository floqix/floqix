import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { DemoBus } from '../../../lib/demoBus';
import { EventTime } from '../../../lib/eventTime';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';
import { MetadataBox } from '../../MetadataBox';

// The panel beside option C's table, for the event you clicked (event): its type, its status, when
// it was received and removed, and its metadata. Where the page hasn't room for both, it covers the
// table (covering; see SidePanel).
interface EventPanelProps {
  event: DemoEvent;
  covering: boolean;
  onCopy: () => void;
  onClose: () => void;
}

export function EventPanel({ event, covering, onCopy, onClose }: EventPanelProps) {
  const { type, receivedAt, removedAt, metadata } = event;

  function written(at: number) {
    return `${EventTime.date(at)}, ${EventTime.time(at)}`;
  }

  return (
    <SidePanel title={type} subtitle={DemoBus.isOnBus(event) ? 'On the bus' : 'Removed'} storageKey="demo-event-panel-width" covering={covering} onClose={onClose}>
      <SidePanelSection title="Received">
        <p className="text-control text-foreground tabular-nums">{written(receivedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Removed">
        <p className="text-control text-foreground tabular-nums">{removedAt === undefined ? '–' : written(removedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Metadata">
        <MetadataBox metadata={metadata} on="panel" onCopy={onCopy} />
      </SidePanelSection>
    </SidePanel>
  );
}
