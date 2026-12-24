import { GraphTop } from '@/pages/session-hardware-review/components/GraphTop';
import { TimeCursor } from '@/pages/session-hardware-review/components/TimeCursor';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { BandTones } from '../lib/bandTones';
import type { Band } from '../lib/interfaces/Band';

// Option B's graph: what each band took over time, its CPU or its memory (measure), one on
// top of the other, the first at the bottom, so their top edge is all of them together; the
// oldest reading first, slots readings across, against a top (ceiling), which the words over
// the graph name (ceilingWords). The local machine's line can run over them, in
// orange (machine). While one is pointed at (pointed, its key), the others fade.
// Pointing at the graph goes back in time (back and onBackChange; see TimeCursor), which
// screen readers hear with what was taken then (words).
//
// Its look: 144px tall, each band in its colour, with a line of the card's white along its
// top to part it from the next; the others at a quarter of their strength while one is
// pointed at, over 150ms; faint lines across at the top and halfway.
interface BandGraphProps {
  bands: readonly Band[];
  measure: keyof Load;
  machine: readonly number[] | undefined;
  ceiling: number;
  ceilingWords: string;
  slots: number;
  pointed: string | undefined;
  words: string;
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
}

export function BandGraph({ bands, measure, machine, ceiling, ceilingWords, slots, pointed, words, back, onBackChange }: BandGraphProps) {
  const values = bands.map((band) => band.history.slice(-slots).map((load) => load[measure]));
  // Each band's floor: all the ones under it, reading by reading.
  const floors = values.map((own, index) => own.map((_, at) => values.slice(0, index).reduce((sum, under) => sum + (under[at] ?? 0), 0)));
  const whole = machine ? new GraphShape(machine, slots, ceiling) : undefined;

  return (
    <div className="flex flex-col">
      <GraphTop words={ceilingWords} />
      <TimeCursor label={`${measure === 'cpu' ? 'CPU' : 'Memory'} over the last 5 minutes`} words={words} slots={slots} back={back} onBackChange={onBackChange}>
        <svg aria-hidden="true" viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="h-36 w-full overflow-visible">
          {[0, GraphShape.HEIGHT / 2].map((y) => (
            <line key={y} x1={0} x2={GraphShape.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
          ))}
          {bands.map((band, index) => {
            const shape = new GraphShape(values[index], slots, ceiling, floors[index]);
            return (
              <g
                key={band.key}
                className={`transition-opacity duration-150 motion-reduce:transition-none ${pointed === undefined || pointed === band.key ? '' : 'opacity-25'}`}
              >
                <path d={shape.area()} className={BandTones.FILLS[band.tone]} />
                <path d={shape.line()} strokeWidth={1} vectorEffect="non-scaling-stroke" className="fill-none stroke-card" />
              </g>
            );
          })}
          {whole ? <path d={whole.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-graph-computer" /> : null}
        </svg>
      </TimeCursor>
    </div>
  );
}
