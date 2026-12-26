import { HealthWords, type HealthState } from '../lib/healthWords';
import { FixButton } from './FixButton';

// How a host is doing (state), in the Status column and in its panel: a dot and its word, as
// the Hosts page has them now, with the button that puts it right after them (onFix), named
// for the host (name) for screen readers. Under them, in 11px grey, is what's wrong in a few
// words, or since when.
interface DemoStatusCellProps {
  name: string;
  state: HealthState;
  onFix?: () => void;
}

export function DemoStatusCell({ name, state, onFix }: DemoStatusCellProps) {
  const { words, dot, reason, fix } = HealthWords.summaryOf(state);

  function handleFix() {
    onFix?.();
  }

  return (
    <span className="flex min-w-0 flex-col items-start">
      <span className="flex max-w-full min-w-0 items-center gap-1.5 text-small text-foreground">
        <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
        <span title={words} className="truncate">
          {words}
        </span>
        {fix && onFix && <FixButton label={`${fix} on ${name}`} words={fix} onClick={handleFix} />}
      </span>
      {reason && <span className="max-w-full truncate pl-3 text-caption text-muted-foreground">{reason}</span>}
    </span>
  );
}
