import { useState } from 'react';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { TIME_PARTS } from '@/pages/performance-tab-review/components/TimeSplitBar';
import { ContextTone } from '@/pages/performance-tab-review/lib/contextTone';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';
import { AnswerRow } from './AnswerRow';
import { TimelineChart } from './TimelineChart';

// How many answers the list shows, the latest first.
const ANSWERS_SHOWN = 8;

// Option C's Performance tab, on the made-up session (simulation): where the time went.
// A line sums the chat up; then the last 10 minutes on a timeline, the CPU and memory of
// its processes over what Claude was doing (see TimelineChart), with what the strip's
// colours mean; then Claude's answers, the latest first, each with its time split and its
// figures (see AnswerRow). Pointing at an answer marks it on the timeline.
//
// Its look: the line in 12px grey, 16px in; each section's title in 12px medium grey, as
// the Artifacts tab's are; the sections 16px apart, 8px in from the panel's edges,
// scrolling under the line with a thin scrollbar.
interface TimelineTabProps {
  simulation: PerformanceSimulation;
}

export function TimelineTab({ simulation }: TimelineTabProps) {
  const [highlighted, setHighlighted] = useState<number>();
  const totals = simulation.totals();
  const context = simulation.context();
  const answers = simulation.answers().slice(-ANSWERS_SHOWN).toReversed();

  return (
    <div className="flex h-full flex-col">
      <p className="shrink-0 px-4 pb-3 text-small text-muted-foreground">
        <span className="tabular-nums text-foreground">{PerformanceStats.formatSeconds(totals.workingSeconds)}</span> of work in{' '}
        {PerformanceStats.formatSeconds(totals.openSeconds)} · {SessionFigures.tokens(SessionFigures.allTokens(totals.tokens))} tokens ·{' '}
        {SessionFigures.cost(totals.cost)} · context {PerformanceStats.formatPercent(ContextTone.percent(context))}
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <section aria-label="The last 10 minutes" className="flex flex-col gap-2 px-1">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h3 className="truncate text-small font-medium text-muted-foreground">The last 10 minutes</h3>
            <span className="shrink-0 text-small text-passive">CPU as a share of all {PerformanceSimulation.CORES} cores</span>
          </div>
          <TimelineChart readings={simulation.readings()} slots={PerformanceSimulation.KEPT_READINGS} highlighted={highlighted} />
          <ul className="flex flex-wrap gap-x-3 gap-y-1 px-1 text-small text-muted-foreground">
            {TIME_PARTS.map((part) => (
              <li key={part.key} className="flex items-center gap-1.5">
                <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${part.fill}`} />
                {part.name}
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Answers" className="flex flex-col gap-1">
          <h3 className="px-2 text-small font-medium text-muted-foreground">Answers</h3>
          <ul className="flex flex-col">
            {answers.map((answer) => (
              <AnswerRow key={answer.number} answer={answer} onHighlight={setHighlighted} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
