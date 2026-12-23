import { MeterBar } from '@/components/common/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { AnswerColumns } from '@/pages/performance-tab-review/components/AnswerColumns';
import { LiveGraph } from '@/pages/performance-tab-review/components/LiveGraph';
import { Sparkline } from '@/pages/performance-tab-review/components/Sparkline';
import { ContextTone } from '@/pages/performance-tab-review/lib/contextTone';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';
import { SparkPath } from '@/pages/performance-tab-review/lib/sparkPath';
import { StatTile } from './StatTile';

// How many answers a tile's columns show, and how many readings a graph shows: the last
// two minutes, as the Performance page's CPU graphs have them.
const ANSWERS_SHOWN = 12;
const READINGS_SHOWN = 60;

// Option A's Performance tab, on the made-up session (simulation): its figures on cards,
// then its processes' graphs. A line says what the figures cover; then, under This chat,
// four tiles, how long Claude worked, the tokens, the cost and the context window, each
// with its last answers as columns, the context with a bar in the context meter's colour;
// under This chat's processes, the CPU and memory of claude and everything it runs, in
// graphs of the last two minutes; and under This computer, its CPU and memory in two more
// tiles. The tiles sit two to a row, four once the panel is wide, and the graphs stack,
// side by side once it's wide.
//
// Its look: the line in 12px grey, 16px in; each section's title in 12px medium grey, as
// the Artifacts tab's are; the cards 8px apart, 12px in from the panel's edges, the
// sections 20px apart, scrolling under the line with a thin scrollbar.
interface StatTilesTabProps {
  simulation: PerformanceSimulation;
}

export function StatTilesTab({ simulation }: StatTilesTabProps) {
  const totals = simulation.totals();
  const answers = simulation.answers().slice(-ANSWERS_SHOWN);
  const context = simulation.context();
  const readings = simulation.readings(READINGS_SHOWN);
  const latest = simulation.latest();
  const sessionCpu = readings.map((reading) => reading.sessionCpu);
  const sessionMemory = readings.map((reading) => reading.sessionMemory);
  const cpuTop = SparkPath.ceilingOf(sessionCpu, SparkPath.PERCENT_TOPS);
  const memoryTop = SparkPath.ceilingOf(sessionMemory, SparkPath.MEMORY_TOPS);

  return (
    <div className="flex h-full flex-col">
      <p className="shrink-0 px-4 pb-3 text-small text-muted-foreground">
        This chat, open {PerformanceStats.formatSeconds(totals.openSeconds)} · read every 2 s
      </p>
      <div className="@container flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section className="flex flex-col gap-2">
          <h3 className="px-1 text-small font-medium text-muted-foreground">This chat</h3>
          <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
            <StatTile label="Claude worked" figure={PerformanceStats.formatSeconds(totals.workingSeconds)} detail={`on ${totals.answers} answers`}>
              <AnswerColumns values={answers.map((answer) => answer.claudeSeconds + answer.toolSeconds + answer.waitSeconds)} />
            </StatTile>
            <StatTile
              label="Tokens"
              figure={SessionFigures.tokens(SessionFigures.allTokens(totals.tokens))}
              detail={`${PerformanceStats.formatPercent(SessionFigures.cacheShare(totals.tokens))} from the cache`}
            >
              <AnswerColumns values={answers.map((answer) => SessionFigures.allTokens(answer.tokens))} />
            </StatTile>
            <StatTile label="Cost" figure={SessionFigures.cost(totals.cost)} detail="at API prices">
              <AnswerColumns values={answers.map((answer) => answer.cost)} />
            </StatTile>
            <StatTile
              label="Context"
              figure={PerformanceStats.formatPercent(ContextTone.percent(context))}
              detail={`${SessionFigures.tokens(context.used)} of ${SessionFigures.tokens(context.window)}`}
              tone={ContextTone.of(context)}
            >
              <div className="flex h-6 items-center">
                <MeterBar parts={[{ value: context.used, tone: ContextTone.meterTone(context) }]} total={context.window} />
              </div>
            </StatTile>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h3 className="text-small font-medium text-muted-foreground">This chat’s processes</h3>
            <span className="text-small tabular-nums text-muted-foreground">{latest.sessionProcesses} running</span>
          </div>
          <div className="grid gap-2 @xl:grid-cols-2">
            <LiveGraph
              title={`CPU, share of all ${PerformanceSimulation.CORES} cores`}
              figure={PerformanceStats.formatPercent(latest.sessionCpu)}
              values={sessionCpu}
              slots={READINGS_SHOWN}
              ceiling={cpuTop}
              ceilingLabel={PerformanceStats.formatPercent(cpuTop)}
              tone="session"
            />
            <LiveGraph
              title="Memory in use"
              figure={PerformanceStats.formatBytes(latest.sessionMemory)}
              values={sessionMemory}
              slots={READINGS_SHOWN}
              ceiling={memoryTop}
              ceilingLabel={PerformanceStats.formatBytes(memoryTop)}
              tone="session"
            />
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="px-1 text-small font-medium text-muted-foreground">This computer</h3>
          <div className="grid grid-cols-2 gap-2">
            <StatTile label="CPU" figure={PerformanceStats.formatPercent(latest.computerCpu)} detail={`${PerformanceSimulation.CORES} cores`}>
              <Sparkline values={readings.map((reading) => reading.computerCpu)} slots={READINGS_SHOWN} ceiling={100} tone="computer" />
            </StatTile>
            <StatTile
              label="Memory"
              figure={PerformanceStats.formatPercent((100 * latest.computerMemory) / PerformanceSimulation.COMPUTER_MEMORY)}
              detail={`${PerformanceStats.formatBytes(latest.computerMemory)} of ${PerformanceStats.formatBytes(PerformanceSimulation.COMPUTER_MEMORY)}`}
            >
              <div className="flex h-6 items-center">
                <MeterBar parts={[{ value: latest.computerMemory, tone: 'passive' }]} total={PerformanceSimulation.COMPUTER_MEMORY} />
              </div>
            </StatTile>
          </div>
        </section>
      </div>
    </div>
  );
}
