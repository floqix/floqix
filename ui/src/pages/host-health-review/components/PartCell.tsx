import { StepStatusIcon } from '@/components/StepStatusIcon';
import type { HostPart } from '../lib/interfaces/HostPart';

// A part of a host (part), in a column of its own, as option C has them: the icon of how it
// is, as a step of Add a host has it, and its version or what's wrong with it. Under them is
// a link that puts it right (onFix), as Update to is under a version, named for the host
// (name) for screen readers. One that couldn't be checked is a dash.
interface PartCellProps {
  name: string;
  part: HostPart;
  onFix: () => void;
}

export function PartCell({ name, part, onFix }: PartCellProps) {
  const { state, words, fix } = part;

  function handleFix() {
    onFix();
  }

  if (state === 'pending') {
    return (
      <span title={words} className="text-small text-passive">
        <span aria-hidden="true">–</span>
        <span className="sr-only">{words}</span>
      </span>
    );
  }
  return (
    <span className="flex min-w-0 flex-col items-start">
      <span className={`flex max-w-full min-w-0 items-center gap-1.5 text-small tabular-nums ${state === 'found' ? 'text-muted-foreground' : 'text-foreground'}`}>
        <StepStatusIcon state={state} />
        <span title={words} className="truncate">
          {words}
        </span>
      </span>
      {fix && (
        <button
          type="button"
          aria-label={`${fix} on ${name}`}
          onClick={handleFix}
          className="ml-5.5 cursor-pointer rounded-sm text-caption text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
        >
          {fix}
        </button>
      )}
    </span>
  );
}
