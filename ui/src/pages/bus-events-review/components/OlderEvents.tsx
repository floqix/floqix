import { PageButtons } from '@/components/common/lib/pageButtons';
import { FigureFormat } from '@/lib/figureFormat';
import type { DemoBus } from '../lib/demoBus';

// What comes past the oldest event in a list: while the app has more of them (more, how many), a
// quiet button that shows some, as a list shows no more than a hundred at first, so the page stays
// quick. After the last one the app has, it says that older ones are gone, if any are.
interface OlderEventsProps {
  bus: DemoBus;
  more: number;
  step: number;
  onShowMore: () => void;
}

export function OlderEvents({ bus, more, step, onShowMore }: OlderEventsProps) {
  const gone = bus.published() - bus.events().length;

  function handleShowMore() {
    onShowMore();
  }

  if (more > 0) {
    return (
      <div className="flex justify-center py-1.5">
        <button type="button" onClick={handleShowMore} className={PageButtons.QUIET_SM}>
          Show {Math.min(more, step)} older
        </button>
      </div>
    );
  }
  if (gone > 0) {
    return (
      <p className="px-4 py-2.5 text-center text-small text-pretty text-muted-foreground">
        The {FigureFormat.count(gone)} before these are gone, as the app keeps the latest {FigureFormat.count(bus.events().length)}.
      </p>
    );
  }
  return null;
}
