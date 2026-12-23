import { useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { TIME_PARTS } from '@/pages/performance-tab-review/components/TimeSplitBar';
import type { HardwareReading } from '@/pages/performance-tab-review/lib/interfaces/HardwareReading';
import type { WorkPhase } from '@/pages/performance-tab-review/lib/interfaces/WorkPhase';
import { SparkPath } from '@/pages/performance-tab-review/lib/sparkPath';
import { WorkRuns } from '@/pages/performance-tab-review/lib/workRuns';

// The fill of a kind of work on the strip, as the split of Claude's time colours it (see
// TIME_PARTS); waiting for your next message draws nothing.
function fillOf(kind: WorkPhase['kind']) {
  return TIME_PARTS.find((part) => part.key === kind)?.shapeFill ?? '';
}

// Option C's timeline of the last readings (readings, the oldest first, slots of them
// across, the newest at the right edge): three lanes on one time axis, the CPU and the
// memory of the session's processes, each as a line over its area, and under them a strip
// of what Claude was doing, coloured as the split of its time, so a climb in the CPU lines
// up with the tool that caused it. An answer picked in the list under it (highlighted, its
// number) is marked by a band across the lanes.
//
// Pointing at the lanes, or the arrow keys once they have the focus, puts a hairline on a
// reading, and the figures at the right show it in place of the latest, with a tip under
// the lanes saying when it was and what Claude was doing; Escape or leaving clears it.
//
// Its look: in a white card with 8px corners, 12px in; the lanes 44px, 28px and 12px tall,
// 6px apart, their names in 12px grey in a 56px column at the left and their figures in
// 12px near-black in one at the right; the lines 1.5px, in near-black over its 10% area,
// with the lane's top in 10px light grey on a faint line; the strip on the meter's grey
// track; under them, the axis in 10px light grey. The tip is drawn as the app's tooltips
// are.
interface TimelineChartProps {
  readings: readonly HardwareReading[];
  slots: number;
  highlighted?: number;
}

export function TimelineChart({ readings, slots, highlighted }: TimelineChartProps) {
  const [pointed, setPointed] = useState<number>();
  const latest = readings[readings.length - 1];
  const shown = pointed === undefined ? undefined : readings[pointed];
  const cpu = readings.map((reading) => reading.sessionCpu);
  const memory = readings.map((reading) => reading.sessionMemory);
  const cpuTop = SparkPath.ceilingOf(cpu, SparkPath.PERCENT_TOPS);
  const memoryTop = SparkPath.ceilingOf(memory, SparkPath.MEMORY_TOPS);
  const cpuGraph = new SparkPath(cpu, slots, cpuTop);
  const memoryGraph = new SparkPath(memory, slots, memoryTop);
  const runs = WorkRuns.of(readings).filter((run) => run.kind !== 'idle');
  const empty = slots - readings.length;
  const band = highlighted === undefined ? undefined : WorkRuns.spanOf(readings, highlighted);
  const minutes = Math.round((slots * 2) / 60);

  // How far across the lanes a reading (at its place in readings) sits, in percent.
  function across(place: number) {
    return (100 * (empty + place)) / Math.max(1, slots - 1);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const place = Math.round(fraction * (slots - 1)) - empty;
    setPointed(place >= 0 && place < readings.length ? place : undefined);
  }

  function handlePointerLeave() {
    setPointed(undefined);
  }

  function handleFocus() {
    setPointed(readings.length - 1);
  }

  function handleBlur() {
    setPointed(undefined);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') setPointed((place) => Math.max(0, (place ?? readings.length) - 1));
    else if (event.key === 'ArrowRight') setPointed((place) => Math.min(readings.length - 1, (place ?? readings.length - 2) + 1));
    else if (event.key === 'Escape') setPointed(undefined);
    else return;
    event.preventDefault();
  }

  const reading = shown ?? latest;

  return (
    <div className="flex flex-col gap-1.5 rounded-md bg-card p-3">
      <div className="flex gap-2">
        <div aria-hidden="true" className="flex w-14 shrink-0 flex-col gap-1.5 text-small text-muted-foreground">
          <span className="flex h-11 items-center">CPU</span>
          <span className="flex h-7 items-center">Memory</span>
          <span className="flex h-3 items-center">Claude</span>
        </div>
        <div
          tabIndex={0}
          role="group"
          aria-label={`The last ${minutes} minutes: the CPU and memory of this chat’s processes, and what Claude was doing. Arrow keys step through the readings.`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="relative flex min-w-0 flex-1 cursor-crosshair flex-col gap-1.5 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Lane path={cpuGraph} top={PerformanceStats.formatPercent(cpuTop)} tall />
          <Lane path={memoryGraph} top={PerformanceStats.formatBytes(memoryTop)} />
          <svg aria-hidden="true" viewBox={`0 0 ${slots} 1`} preserveAspectRatio="none" className="h-3 w-full">
            <rect x={0} y={0} width={slots} height={1} className="fill-meter-track" />
            {runs.map((run) => (
              <rect key={run.from} x={empty + run.from} y={0} width={run.to - run.from + 1} height={1} className={fillOf(run.kind)} />
            ))}
          </svg>
          {band && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-y-1 rounded-sm bg-interactive-active"
              style={{ left: `${across(band.from)}%`, width: `${Math.max(0.5, across(band.to) - across(band.from))}%` }}
            />
          )}
          {shown && pointed !== undefined && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute -inset-y-1 w-px bg-border-strong" style={{ left: `${across(pointed)}%` }} />
              <ReadingTip reading={shown} latestAt={latest.at} at={across(pointed)} />
            </>
          )}
        </div>
        <div className="flex w-14 shrink-0 flex-col gap-1.5 text-right text-small tabular-nums text-foreground">
          <span className="flex h-11 items-center justify-end">{PerformanceStats.formatPercent(reading.sessionCpu)}</span>
          <span className="flex h-7 items-center justify-end">{PerformanceStats.formatBytes(reading.sessionMemory)}</span>
          <span aria-hidden="true" className="h-3" />
        </div>
      </div>
      <div aria-hidden="true" className="flex justify-between px-16 text-micro tabular-nums text-passive">
        <span>{minutes} min ago</span>
        <span>{minutes / 2} min</span>
        <span>now</span>
      </div>
    </div>
  );
}

// A lane of the timeline: a line over its area (path), with the lane's top (top) in light
// grey on a faint line across its top; 44px tall (tall) or 28px.
interface LaneProps {
  path: SparkPath;
  top: string;
  tall?: boolean;
}

function Lane({ path, top, tall = false }: LaneProps) {
  const area = path.area();
  const line = path.line();

  return (
    <div className="relative">
      <svg aria-hidden="true" viewBox={`0 0 ${SparkPath.WIDTH} ${SparkPath.HEIGHT}`} preserveAspectRatio="none" className={`w-full overflow-visible ${tall ? 'h-11' : 'h-7'}`}>
        <line x1={0} x2={SparkPath.WIDTH} y1={0} y2={0} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
        {area && <polygon points={area} className="fill-graph-app-fill" />}
        {line && <path d={line} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary" />}
      </svg>
      <span aria-hidden="true" className="absolute top-0 left-0 -translate-y-1/2 bg-card pr-1.5 text-micro tabular-nums text-passive">
        {top}
      </span>
    </div>
  );
}

// The tip under the lanes for the reading pointed at (reading), at how far across the
// lanes it sits (at, in percent): how long before the latest reading (latestAt) it was
// taken, what Claude was doing then, after a dot of its colour, and on which answer. It
// sits centred on the hairline, and against the lanes' edge near either end. Screen readers
// hear it as it changes.
interface ReadingTipProps {
  reading: HardwareReading;
  latestAt: number;
  at: number;
}

function ReadingTip({ reading, latestAt, at }: ReadingTipProps) {
  const ago = latestAt - reading.at;
  const place = at < 25 ? 'left-0' : at > 75 ? 'right-0' : '-translate-x-1/2';
  const fill = TIME_PARTS.find((part) => part.key === reading.kind)?.fill;

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none absolute top-full z-10 mt-6 flex w-max max-w-[260px] flex-col gap-0.5 rounded-md bg-popover px-3 py-2 text-small text-foreground shadow-popover ${place}`}
      style={place === '-translate-x-1/2' ? { left: `${at}%` } : undefined}
    >
      <span className="tabular-nums text-muted-foreground">{ago < 2 ? 'Now' : `${PerformanceStats.formatSeconds(ago)} ago`}</span>
      <span className="flex items-center gap-1.5">
        {fill && <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${fill}`} />}
        <span className="truncate">{reading.doing}</span>
      </span>
      {reading.answer !== undefined && <span className="text-muted-foreground">On answer {reading.answer}</span>}
    </div>
  );
}
