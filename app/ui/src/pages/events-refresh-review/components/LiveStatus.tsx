import type { EventReadings } from '../lib/eventReadings';
import { Age } from './Age';

// Whether a demo's table is up to date (readings), in its heading, in options A and D: a green dot
// and Live, with how long ago the last event came in, so that a table that's quiet doesn't look like
// one that's stuck. Once reading fails, an orange dot and when the table was last updated.
//
// Its look is that of a host's status on the Hosts page: a 6px dot before its words, in 12px, near-
// black for the status and grey for the rest, which is left out where there's no room for it.
// Screen readers hear when it stops being live, and not each time its age moves on.
interface LiveStatusProps {
  readings: EventReadings;
}

export function LiveStatus({ readings }: LiveStatusProps) {
  const live = readings.live();
  const readAt = readings.readAt();
  const newestAt = readings.newestAt();

  return (
    <span className="flex items-center gap-1.5 text-small whitespace-nowrap text-muted-foreground tabular-nums">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${live ? 'bg-success' : 'bg-warning'}`} />
      {live && (
        <span>
          <span className="text-foreground">Live</span>
          {newestAt !== undefined && (
            <span className="@max-md:hidden">
              , last event <Age at={newestAt} />
            </span>
          )}
        </span>
      )}
      {!live && readAt !== undefined && (
        <span className="text-foreground">
          Last updated <Age at={readAt} />
        </span>
      )}
      <span role="status" className="sr-only">
        {live ? '' : 'The events are no longer up to date.'}
      </span>
    </span>
  );
}
