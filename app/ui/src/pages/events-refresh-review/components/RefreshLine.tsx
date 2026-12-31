import { Refresh, Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { EventReadings } from '../lib/eventReadings';
import { Age } from './Age';

// Option B's end of the table's heading: when the table was last updated (readings), and Refresh,
// which reads the events at once, and tries a host that's offline again. While it does, the button
// says so after a spinner, and keeps the focus. For a few seconds after, what came of it stands in
// for when the table was updated, and screen readers hear it.
//
// Its look is that of a host's page, which says when the host was last checked before Check again
// (see CheckedLine): 12px grey, and a quiet 28px button.
interface RefreshLineProps {
  readings: EventReadings;
}

export function RefreshLine({ readings }: RefreshLineProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const refreshing = readings.refreshing();
  const refreshed = readings.refreshed();
  const readAt = readings.readAt();

  function handleClick() {
    void readings.refresh();
  }

  return (
    <span className="-mr-2.5 flex h-7 items-center text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {!refreshing && refreshed && <span className="text-foreground">{refreshed}</span>}
      {!refreshing && !refreshed && readAt !== undefined && (
        <span className="@max-md:hidden">
          Updated <Age at={readAt} />
        </span>
      )}
      <button type="button" aria-disabled={refreshing} onClick={handleClick} className={PageButtons.QUIET_SM}>
        {refreshing ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        ) : (
          <Refresh size={14} aria-hidden="true" className="shrink-0" />
        )}
        {refreshing ? 'Refreshing' : 'Refresh'}
      </button>
      <span role="status" className="sr-only">
        {refreshed}
      </span>
    </span>
  );
}
