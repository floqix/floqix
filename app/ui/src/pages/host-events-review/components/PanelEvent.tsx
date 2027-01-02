import { useEffect, useRef, type KeyboardEvent } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanelSection } from '@/components/common/SidePanel';
import { MetadataBox } from '@/components/performance-monitor/components/event-panel/components/MetadataBox';
import { EventTime } from '@/components/performance-monitor/lib/eventTime';
import type { BusEventListing } from '@/lib/bridge';

// An event in the side panel that lists them, in the list's place (event): what the panel beside the
// Performance page's table shows of one (see EventPanel), under a way back to the list (onBack),
// which takes the focus as the event opens. Escape goes back too.
interface PanelEventProps {
  event: BusEventListing;
  onBack: () => void;
}

export function PanelEvent({ event, onBack }: PanelEventProps) {
  const backRef = useRef<HTMLButtonElement>(null);
  const { type, onBus, receivedAt, removedAt, metadata } = event;

  useEffect(() => backRef.current?.focus({ preventScroll: true }), []);

  function handleBack() {
    onBack();
  }

  function handleKeyDown(press: KeyboardEvent) {
    if (press.key !== 'Escape' || press.defaultPrevented) return;
    press.preventDefault();
    onBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <span className="-ml-2.5 flex">
          <button ref={backRef} type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
            <ChevronLeft size={14} aria-hidden="true" />
            All events
          </button>
        </span>
        <div className="flex flex-col">
          <h3 className="text-title break-words text-foreground">{type}</h3>
          <p className="text-small text-muted-foreground">{onBus ? 'On the bus' : 'Removed'}</p>
        </div>
      </div>
      <SidePanelSection title="Received">
        <p className="text-control text-foreground tabular-nums">{EventTime.dateAndTime(receivedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Removed">
        <p className="text-control text-foreground tabular-nums">{removedAt === undefined ? EventTime.noRemoval(onBus) : EventTime.dateAndTime(removedAt)}</p>
      </SidePanelSection>
      <SidePanelSection title="Metadata">
        <MetadataBox metadata={metadata} />
      </SidePanelSection>
    </div>
  );
}
