import type { ListedEvent } from '../lib/interfaces/ListedEvent';
import { EventRow } from './EventRow';

// The table of a demo's Events tab, as the app draws it (see EventsSection, in the Performance
// page's events-section/): a row to each of events, the one whose ID is openId open.
interface EventsTableProps {
  events: ListedEvent[];
  openId?: string;
  onToggle: (id: string, row: Element) => void;
}

export function EventsTable({ events, openId, onToggle }: EventsTableProps) {
  return (
    <div className="@container">
      <table aria-label="Events" className="w-full border-collapse text-left text-small tabular-nums @2xl:table-fixed @max-2xl:block">
        <colgroup className="@max-2xl:hidden">
          <col />
          <col className="w-27" />
          <col className="w-40" />
          <col className="w-41" />
        </colgroup>
        <thead className="@max-2xl:hidden">
          <tr className="border-b border-border text-muted-foreground">
            <th className="pt-2 pr-3 pb-2 pl-4 font-medium">Event type</th>
            <th className="px-3 pt-2 pb-2 font-medium">Status</th>
            <th className="px-3 pt-2 pb-2 font-medium">Received</th>
            <th className="pt-2 pr-4 pb-2 pl-3 font-medium">Removed</th>
          </tr>
        </thead>
        <tbody className="@max-2xl:block">
          {events.map(({ id, type, onBus, receivedAt, removedAt, litAt }) => (
            <EventRow key={id} id={id} type={type} onBus={onBus} receivedAt={receivedAt} removedAt={removedAt} litAt={litAt} open={id === openId} onToggle={onToggle} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
