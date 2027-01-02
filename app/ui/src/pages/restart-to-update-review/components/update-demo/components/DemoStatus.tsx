import { useEffect, useRef } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoRun } from '../../../lib/demo-run/demoRun';

// What goes on in a demo, under its desktop: how many seconds have gone by since Restart to update, what
// Floqix or the system does, and a button that skips to the end, or once it's there, starts again. The
// button takes the focus as it comes, as Restart to update, which had it, goes. In a narrow demo, what
// goes on is on a line of its own, whose room is kept from the start, so nothing under it moves.
interface DemoStatusProps {
  run: DemoRun;
}

export function DemoStatus({ run }: DemoStatusProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const started = run.hasStarted();
  const playing = run.isPlaying();

  useEffect(() => {
    if (started) buttonRef.current?.focus({ preventScroll: true });
  }, [started]);

  function handleClick() {
    if (playing) run.skip();
    else run.reset();
  }

  return (
    <div className="flex min-h-14 flex-wrap items-start justify-between gap-x-3 @min-[560px]:min-h-7 @min-[560px]:flex-nowrap">
      {started && (
        <span aria-hidden="true" className="w-11 shrink-0 py-1 text-control font-medium text-foreground tabular-nums">
          {run.elapsed().toFixed(1)} s
        </span>
      )}
      <p role="status" className="order-last w-full min-w-0 py-1 text-control text-pretty text-muted-foreground @min-[560px]:order-none @min-[560px]:flex-1">
        {run.scene().says}
      </p>
      {started && (
        <button ref={buttonRef} type="button" onClick={handleClick} className={PageButtons.SECONDARY_SM}>
          {playing ? 'Skip to the end' : 'Start again'}
        </button>
      )}
    </div>
  );
}
