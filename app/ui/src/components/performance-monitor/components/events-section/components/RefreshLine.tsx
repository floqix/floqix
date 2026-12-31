import { Refresh, Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { AgeWords } from '@/lib/ageWords';
import { LoopAnimation } from '@/lib/loopAnimation';
import { TimeAgo } from '@/lib/timeAgo';

// When the events were last read (at, a Date.now() time), once they have been, in 12px grey, which
// moves on by itself as the time passes, and Refresh after it (onRefresh), which reads them again,
// as a host's page has Check again (see CheckedLine). While they're being read (refreshing), the
// button says so instead, after a spinner, and keeps the focus. What came of a Refresh (result),
// such as "3 new events", stands in near-black where the time was, and screen readers hear it. With
// little room, the time is left out.
interface RefreshLineProps {
  at?: number;
  refreshing: boolean;
  result?: string;
  onRefresh: () => void;
}

export function RefreshLine({ at, refreshing, result, onRefresh }: RefreshLineProps) {
  const age = TimeAgo.useAge(at ?? 0);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  function handleClick() {
    onRefresh();
  }

  return (
    <span className="-mr-2.5 flex h-7 items-center text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {at !== undefined && !refreshing && !result && (
        <span className="@max-lg:hidden">
          Updated <time dateTime={new Date(at).toISOString()}>{AgeWords.inWords(age)}</time>
        </span>
      )}
      <span role="status" className="text-foreground">
        {result}
      </span>
      <button type="button" aria-disabled={refreshing} onClick={handleClick} className={PageButtons.QUIET_SM}>
        {refreshing ? (
          <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0" />
        ) : (
          <Refresh size={14} aria-hidden="true" className="shrink-0" />
        )}
        {refreshing ? 'Refreshing' : 'Refresh'}
      </button>
    </span>
  );
}
