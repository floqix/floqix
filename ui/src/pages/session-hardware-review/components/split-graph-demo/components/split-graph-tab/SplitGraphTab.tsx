import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowLeft } from '@mynaui/icons-react';
import { ArtifactViewFocus } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/artifactViewFocus';
import { IconButton } from '@/components/common/IconButton';
import { MeasureSwitch } from '@/pages/session-hardware-review/components/MeasureSwitch';
import { TabTitle } from '@/pages/session-hardware-review/components/TabTitle';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import type { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { BandGraph } from './components/BandGraph';
import { BandRow } from './components/BandRow';
import { BandTones } from './lib/bandTones';
import { SessionBands } from './lib/sessionBands';

// How many readings the graph holds: 5 minutes.
const SLOTS = 150;

// Option B's tab: one graph of what the session takes (simulation), its CPU or its memory,
// split into a band of colour for each agent, stacked, so the top edge is the session's and
// each band's height an agent's share, with the local machine's line over them; under it,
// a row for each band (see BandRow), which names it and gives its figures. Opening an
// agent's row splits the graph by that agent's processes instead, the same way, until the
// back arrow, or Escape, goes back to the whole session, with the focus on the row again.
// Pointing at a row fades the other bands, and pointing at the graph turns the figures to
// that moment. Agents that ran no command have no band, so a line under the rows names
// them.
//
// Its look: the title as every tab's in the panel; the graph on a white card with 10px
// corners and the hairline, under what it's of, the figure in 21px semibold, and the
// switch between CPU and memory at the right; the rows under it, under heads in 11px grey.
interface SplitGraphTabProps {
  simulation: SessionSimulation;
}

export function SplitGraphTab({ simulation }: SplitGraphTabProps) {
  const [measure, setMeasure] = useState<keyof Load>('cpu');
  const [openKey, setOpenKey] = useState<string>();
  const [pointed, setPointed] = useState<string>();
  const [back, setBack] = useState<number>();
  const focus = ArtifactViewFocus.useArtifactViewFocus();
  const tones = BandTones.useBandTones();
  const parts = simulation.parts();
  const opened = parts.find((part) => part.key === openKey);
  const bands = opened ? SessionBands.ofPart(opened) : SessionBands.ofSession(parts, tones);
  const bandless = parts.filter((part) => SessionParts.isAgent(part) && part.peak.memory === 0);
  const history = opened ? opened.history : simulation.session();
  const machine = simulation.machine();
  const whole = Loads.at(history, back);
  const wholeWords = LoadWords.of(whole, measure);
  const scaledTo = (opened ? history : machine).slice(-SLOTS).map((load) => load.cpu);
  const ceiling = measure === 'cpu' ? GraphShape.percentCeiling(scaledTo) : opened ? GraphShape.memoryCeiling(history.slice(-SLOTS).map((load) => load.memory)) : SimulatedMachine.MEMORY;

  function peakOf(loads: readonly Load[]) {
    return loads.slice(-SLOTS).reduce(Loads.highest, Loads.NOTHING);
  }

  function open(key: string) {
    setOpenKey(key);
    setPointed(undefined);
    focus.toBackArrow();
  }

  function handleBack() {
    if (openKey) focus.toOpener(openKey);
    setOpenKey(undefined);
    setPointed(undefined);
  }

  // Escape goes back to the whole session, unless the graph took it first.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented || !opened) return;
    event.preventDefault();
    handleBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full flex-col">
      <TabTitle parts={parts} />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section className="mx-2 flex shrink-0 flex-col gap-3 rounded-[10px] border border-border bg-card p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              <div className="flex h-6 min-w-0 items-center gap-1">
                {opened ? (
                  <span className="-ml-1 flex">
                    <IconButton ref={focus.backArrow} label="Back to the whole session" title="Back (Esc)" onClick={handleBack}>
                      <ArrowLeft size={14} aria-hidden="true" />
                    </IconButton>
                  </span>
                ) : null}
                <h3 className="truncate text-small font-medium text-muted-foreground">{opened ? opened.name : 'This session, by agent'}</h3>
              </div>
              <p className="flex items-baseline gap-1.5 whitespace-nowrap tabular-nums">
                <span className="text-heading text-foreground">{wholeWords}</span>
                <span className="truncate text-caption text-muted-foreground">
                  {opened ? `of this session’s ${LoadWords.of(Loads.at(simulation.session(), back), measure)}` : `of the ${LoadWords.of(Loads.at(machine, back), measure)} in use`}
                </span>
              </p>
            </div>
            <MeasureSwitch measure={measure} onMeasureChange={setMeasure} />
          </div>
          <BandGraph
            bands={bands}
            measure={measure}
            machine={opened ? undefined : machine.map((load) => load[measure])}
            ceiling={ceiling}
            ceilingWords={measure === 'cpu' ? `${ceiling}% · ${SimulatedMachine.coresIn(ceiling)} cores` : LoadWords.memory({ cpu: 0, memory: ceiling })}
            slots={SLOTS}
            pointed={pointed}
            words={wholeWords}
            back={back}
            onBackChange={setBack}
          />
          <p aria-hidden="true" className="flex items-center gap-1.5 text-caption text-muted-foreground">
            {opened ? null : (
              <>
                <span className="h-0.5 w-2.5 shrink-0 rounded-full bg-graph-computer" />
                Local machine
              </>
            )}
            <span className="ml-auto text-passive">Last 5 min</span>
          </p>
        </section>
        <section className="flex shrink-0 flex-col gap-1">
          <div className="grid grid-cols-[minmax(0,1fr)_58px_58px_12px] items-center gap-x-3 px-2 text-caption text-muted-foreground tabular-nums">
            <h3 className="truncate text-small font-medium">{opened ? 'Its processes' : 'Breakdown'}</h3>
            <span className="text-right">{back === undefined ? 'Now' : 'Then'}</span>
            <span className="text-right">Peak</span>
          </div>
          <ul className="flex flex-col">
            {bands.toReversed().map((band) => (
              <BandRow
                key={band.key}
                band={band}
                now={LoadWords.orDash(Loads.at(band.history, back), measure)}
                peak={LoadWords.orDash(peakOf(band.history), measure)}
                buttonRef={focus.openerRef(band.key)}
                onOpen={() => open(band.key)}
                onPoint={setPointed}
              />
            ))}
          </ul>
          <div className="flex flex-col gap-1 px-2 pt-2 text-caption text-pretty text-muted-foreground">
            {opened ? (
              SessionParts.unmeasured(opened).map((words) => <p key={words}>{words}</p>)
            ) : bandless.length > 0 ? (
              <p>
                {LoadWords.counted(bandless.length, 'agent')} ran no commands, so there’s no band for {bandless.length === 1 ? 'it' : 'them'}: {bandless.map((part) => part.name).join(', ')}.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
