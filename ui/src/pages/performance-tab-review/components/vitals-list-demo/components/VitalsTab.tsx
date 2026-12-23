import { useState } from 'react';
import type { ReactNode } from 'react';
import { MeterBar } from '@/components/common/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { AnswerColumns } from '@/pages/performance-tab-review/components/AnswerColumns';
import { LiveGraph } from '@/pages/performance-tab-review/components/LiveGraph';
import { Sparkline } from '@/pages/performance-tab-review/components/Sparkline';
import { TimeSplitBar } from '@/pages/performance-tab-review/components/TimeSplitBar';
import { ContextTone } from '@/pages/performance-tab-review/lib/contextTone';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';
import { SparkPath } from '@/pages/performance-tab-review/lib/sparkPath';
import { ProcessList } from './ProcessList';
import { VitalRow } from './VitalRow';

// How many answers a row's columns show, and how many readings a sparkline or graph
// shows: the last two minutes, as the Performance page's CPU graphs have them.
const ANSWERS_SHOWN = 12;
const READINGS_SHOWN = 60;

// Option B's Performance tab, on the made-up session (simulation): one list of the
// session's vitals, a row each, in three groups, This chat, This chat's processes and This
// computer, each row with its trend and its figure, as Task Manager lists the computer's
// parts down its left, each with a small graph. A row opens in place to show what's
// behind its figure: where Claude's time went, the tokens by kind, what the cost means,
// the context window in full, a graph of the CPU or memory, saying what it's a share of,
// with the processes under the session and the most the session has taken, as Xcode keeps
// the highest value it has seen; and the computer's graph. The processes' CPU row starts
// open. Several rows can be open at once.
//
// Its look: the line in 12px grey, 16px in; each group's title in 12px medium grey, as
// the Artifacts tab's are, with how far back its trends go in light grey at the right;
// the groups 16px apart, the list 8px in from the panel's edges, scrolling under the line
// with a thin scrollbar.
interface VitalsTabProps {
  simulation: PerformanceSimulation;
}

export function VitalsTab({ simulation }: VitalsTabProps) {
  const [open, setOpen] = useState<string[]>(['session-cpu']);
  const totals = simulation.totals();
  const answers = simulation.answers().slice(-ANSWERS_SHOWN);
  const answerNow = simulation.answerNow();
  const allAnswers = simulation.answers();
  const longest = allAnswers.reduce((most, answer) => (worked(answer) > worked(most) ? answer : most), allAnswers[0]);
  const costliest = allAnswers.reduce((most, answer) => (answer.cost > most.cost ? answer : most), allAnswers[0]);
  const context = simulation.context();
  const readings = simulation.readings(READINGS_SHOWN);
  const latest = simulation.latest();
  const sessionCpu = readings.map((reading) => reading.sessionCpu);
  const sessionMemory = readings.map((reading) => reading.sessionMemory);
  const computerCpu = readings.map((reading) => reading.computerCpu);
  const cpuTop = SparkPath.ceilingOf(sessionCpu, SparkPath.PERCENT_TOPS);
  const memoryTop = SparkPath.ceilingOf(sessionMemory, SparkPath.MEMORY_TOPS);
  const computerShare = (100 * latest.computerMemory) / PerformanceSimulation.COMPUTER_MEMORY;
  const highest = simulation.highest();

  // How long Claude worked on an answer (answer), in seconds.
  function worked(answer: (typeof allAnswers)[number]) {
    return answer.claudeSeconds + answer.toolSeconds + answer.waitSeconds;
  }

  function toggle(row: string) {
    setOpen((rows) => (rows.includes(row) ? rows.filter((each) => each !== row) : [...rows, row]));
  }

  return (
    <div className="flex h-full flex-col">
      <p className="shrink-0 px-4 pb-3 text-small text-muted-foreground">
        This chat, open {PerformanceStats.formatSeconds(totals.openSeconds)} · read every 2 s
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <VitalGroup title="This chat" span="last 12 answers">
          <VitalRow
            label="Claude worked"
            figure={PerformanceStats.formatSeconds(totals.workingSeconds)}
            chart={<AnswerColumns values={answers.map(worked)} />}
            open={open.includes('worked')}
            onToggle={() => toggle('worked')}
          >
            <TimeSplitBar claudeSeconds={totals.claudeSeconds} toolSeconds={totals.toolSeconds} waitSeconds={totals.waitSeconds} legend />
            <p className="text-small text-muted-foreground">
              {totals.answers} answers, {PerformanceStats.formatCount(totals.requests)} requests to the model and {totals.toolCalls} tool calls, {totals.failedCalls} of them failed.
              {longest && ` The longest answer was ${longest.number}, at ${PerformanceStats.formatSeconds(worked(longest))}.`}
              {answerNow && ` This one has taken ${PerformanceStats.formatSeconds(worked(answerNow))} so far.`}
            </p>
          </VitalRow>
          <VitalRow
            label="Tokens"
            figure={SessionFigures.tokens(SessionFigures.allTokens(totals.tokens))}
            chart={<AnswerColumns values={answers.map((answer) => SessionFigures.allTokens(answer.tokens))} />}
            open={open.includes('tokens')}
            onToggle={() => toggle('tokens')}
          >
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-small">
              <dt className="text-muted-foreground">New input</dt>
              <dd className="text-right tabular-nums text-foreground">{SessionFigures.tokens(totals.tokens.input)}</dd>
              <dt className="text-muted-foreground">Written to the cache</dt>
              <dd className="text-right tabular-nums text-foreground">{SessionFigures.tokens(totals.tokens.cacheWrite)}</dd>
              <dt className="text-muted-foreground">Read from the cache</dt>
              <dd className="text-right tabular-nums text-foreground">{SessionFigures.tokens(totals.tokens.cacheRead)}</dd>
              <dt className="text-muted-foreground">Written by Claude</dt>
              <dd className="text-right tabular-nums text-foreground">{SessionFigures.tokens(totals.tokens.output)}</dd>
            </dl>
            <p className="text-small text-muted-foreground">
              {PerformanceStats.formatPercent(SessionFigures.cacheShare(totals.tokens))} of what the model read came from the cache, which is quicker and cheaper than reading it anew.
            </p>
          </VitalRow>
          <VitalRow
            label="Cost"
            figure={SessionFigures.cost(totals.cost)}
            chart={<AnswerColumns values={answers.map((answer) => answer.cost)} />}
            open={open.includes('cost')}
            onToggle={() => toggle('cost')}
          >
            <p className="text-small text-muted-foreground">
              What this chat would cost at API prices, as claude estimates it, subagents included. On a Pro or Max plan it isn’t what you pay: Settings’ Usage tab
              shows how much of your plan is used.
              {costliest && ` The costliest answer was ${costliest.number}, at ${SessionFigures.cost(costliest.cost)}.`}
            </p>
          </VitalRow>
          <VitalRow
            label="Context"
            figure={PerformanceStats.formatPercent(ContextTone.percent(context))}
            tone={ContextTone.of(context)}
            chart={<MeterBar parts={[{ value: context.used, tone: ContextTone.meterTone(context) }]} total={context.window} thin />}
            open={open.includes('context')}
            onToggle={() => toggle('context')}
          >
            <MeterBar parts={[{ value: context.used, tone: ContextTone.meterTone(context) }]} total={context.window} />
            <p className="text-small text-muted-foreground">
              {PerformanceStats.formatCount(context.used)} of {PerformanceStats.formatCount(context.window)} tokens. Claude Code compacts the conversation as it nears the
              limit.
            </p>
          </VitalRow>
        </VitalGroup>

        <VitalGroup title="This chat’s processes" span="last 2 min">
          <VitalRow
            label="CPU"
            figure={PerformanceStats.formatPercent(latest.sessionCpu)}
            chart={<Sparkline values={sessionCpu} slots={READINGS_SHOWN} ceiling={cpuTop} tone="session" />}
            open={open.includes('session-cpu')}
            onToggle={() => toggle('session-cpu')}
          >
            <LiveGraph
              title={`Share of all ${PerformanceSimulation.CORES} cores`}
              figure={PerformanceStats.formatPercent(latest.sessionCpu)}
              values={sessionCpu}
              slots={READINGS_SHOWN}
              ceiling={cpuTop}
              ceilingLabel={PerformanceStats.formatPercent(cpuTop)}
              tone="session"
            />
            <ProcessList processes={simulation.processes()} by="cpu" />
            <p className="text-small text-muted-foreground">
              claude and everything it runs, as Task Manager counts an app. The most this chat has taken:{' '}
              <span className="tabular-nums text-foreground">{PerformanceStats.formatPercent(highest.cpu)}</span>.
            </p>
          </VitalRow>
          <VitalRow
            label="Memory"
            figure={PerformanceStats.formatBytes(latest.sessionMemory)}
            chart={<Sparkline values={sessionMemory} slots={READINGS_SHOWN} ceiling={memoryTop} tone="session" />}
            open={open.includes('session-memory')}
            onToggle={() => toggle('session-memory')}
          >
            <LiveGraph
              title={`In use, of ${PerformanceStats.formatBytes(PerformanceSimulation.COMPUTER_MEMORY)} on this computer`}
              figure={PerformanceStats.formatBytes(latest.sessionMemory)}
              values={sessionMemory}
              slots={READINGS_SHOWN}
              ceiling={memoryTop}
              ceilingLabel={PerformanceStats.formatBytes(memoryTop)}
              tone="session"
            />
            <ProcessList processes={simulation.processes()} by="memory" />
            <p className="text-small text-muted-foreground">
              The most this chat has held: <span className="tabular-nums text-foreground">{PerformanceStats.formatBytes(highest.memory)}</span>. On a host with a
              memory limit, the bar would be against that limit.
            </p>
          </VitalRow>
        </VitalGroup>

        <VitalGroup title="This computer" span="last 2 min">
          <VitalRow
            label="CPU"
            figure={PerformanceStats.formatPercent(latest.computerCpu)}
            chart={<Sparkline values={computerCpu} slots={READINGS_SHOWN} ceiling={100} tone="computer" />}
            open={open.includes('computer-cpu')}
            onToggle={() => toggle('computer-cpu')}
          >
            <LiveGraph
              title={`All ${PerformanceSimulation.CORES} cores`}
              figure={PerformanceStats.formatPercent(latest.computerCpu)}
              values={computerCpu}
              slots={READINGS_SHOWN}
              ceiling={100}
              ceilingLabel="100%"
              tone="computer"
            />
          </VitalRow>
          <VitalRow
            label="Memory"
            figure={PerformanceStats.formatPercent(computerShare)}
            chart={<MeterBar parts={[{ value: latest.computerMemory, tone: 'passive' }]} total={PerformanceSimulation.COMPUTER_MEMORY} thin />}
            open={open.includes('computer-memory')}
            onToggle={() => toggle('computer-memory')}
          >
            <p className="text-small text-muted-foreground">
              {PerformanceStats.formatBytes(latest.computerMemory)} of {PerformanceStats.formatBytes(PerformanceSimulation.COMPUTER_MEMORY)} in use, this chat’s processes
              holding {PerformanceStats.formatBytes(latest.sessionMemory)} of it.
            </p>
          </VitalRow>
        </VitalGroup>
      </div>
    </div>
  );
}

// A group of rows in the list (children), under its title, with how far back its rows'
// trends go (span) at the right.
interface VitalGroupProps {
  title: string;
  span: string;
  children: ReactNode;
}

function VitalGroup({ title, span, children }: VitalGroupProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 px-2">
        <h3 className="truncate text-small font-medium text-muted-foreground">{title}</h3>
        <span className="shrink-0 text-small text-passive">{span}</span>
      </div>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}
