import { FigureFormat } from '@/lib/figureFormat';

// How many events there are (all), and while any are still on the bus, how many (onBus), in 12px
// grey, those on the bus in near-black: "74 events, 1 on the bus".
interface EventCountProps {
  all: number;
  onBus: number;
}

export function EventCount({ all, onBus }: EventCountProps) {
  return (
    <span className="text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {FigureFormat.count(all)} {all === 1 ? 'event' : 'events'}
      {onBus > 0 && (
        <>
          , <span className="text-foreground">{FigureFormat.count(onBus)} on the bus</span>
        </>
      )}
    </span>
  );
}
