import { CheckCircle, Spinner, XCircle } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { DemoChecks } from '../lib/interfaces/DemoChecks';

// How a pull request's checks stand (checks), in words with a mark before them: a spinner
// in amber while they run, with how many have finished; a green check once all passed;
// and a red cross with the one that failed.
//
// Its look: a 12px mark 4px before 12px grey text, on one line, or 11px text when compact,
// for the line under a row's title.
interface ChecksStatusProps {
  checks: DemoChecks;
  compact?: boolean;
}

export function ChecksStatus({ checks, compact }: ChecksStatusProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  let mark;
  let words;
  if (checks.state === 'running') {
    mark = <Spinner ref={spin} size={12} stroke={2} aria-hidden="true" className="shrink-0 text-caution" />;
    words = `Checks running, ${checks.passed} of ${checks.total} done`;
  } else if (checks.state === 'passed') {
    mark = <CheckCircle size={12} stroke={2} aria-hidden="true" className="shrink-0 text-success" />;
    words = checks.total === 1 ? 'The check passed' : `All ${checks.total} checks passed`;
  } else {
    mark = <XCircle size={12} stroke={2} aria-hidden="true" className="shrink-0 text-destructive" />;
    words = `${checks.failed ?? 'A check'} failed, ${checks.passed} of ${checks.total} passed`;
  }

  return (
    <span className={`inline-flex min-w-0 items-center gap-1 text-muted-foreground ${compact ? 'text-caption' : 'text-small'}`}>
      {mark}
      <span className="truncate">{words}</span>
    </span>
  );
}
