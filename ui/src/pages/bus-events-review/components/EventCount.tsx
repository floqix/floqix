import { FigureFormat } from '@/lib/figureFormat';
import type { DemoBus } from '../lib/demoBus';

// How many events there are, in 12px grey beside a heading: "67 events", or once more were
// published than the app keeps, "Latest 1,000 of 3,214". While only some show (shown), it says how
// many of them do: "12 of 67".
interface EventCountProps {
  bus: DemoBus;
  shown?: number;
}

export function EventCount({ bus, shown }: EventCountProps) {
  const kept = bus.events().length;
  const all = bus.published() > kept ? `Latest ${FigureFormat.count(kept)} of ${FigureFormat.count(bus.published())}` : `${FigureFormat.count(kept)} ${kept === 1 ? 'event' : 'events'}`;

  return (
    <span className="text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {shown === undefined || shown === kept ? all : `${FigureFormat.count(shown)} of ${FigureFormat.count(kept)}`}
    </span>
  );
}
