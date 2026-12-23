import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { TimeSplitBar } from '@/pages/performance-tab-review/components/TimeSplitBar';
import type { SimulatedAnswer } from '@/pages/performance-tab-review/lib/interfaces/SimulatedAnswer';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';

// One of Claude's answers in option C's list (answer): its number, the first line of your
// message, and how long Claude worked on it, "so far" while it still works; under them,
// where that time went, as a thin split bar; and a line of its figures: tool calls,
// tokens, cost and how busy the session's processes were at their busiest. Pointing at it
// marks its stretch on the timeline above, through onHighlight, and leaving clears it.
//
// Its look: 8px in, with 8px corners and the 4% tint while pointed at; the number in 12px
// light grey, in a 20px column, the message in 13px near-black, cut short to fit, the time
// in 12px at the right; the bar and the line 28px in, under the message, the line in 12px
// grey.
interface AnswerRowProps {
  answer: SimulatedAnswer;
  onHighlight: (answer: number | undefined) => void;
}

export function AnswerRow({ answer, onHighlight }: AnswerRowProps) {
  const working = answer.endedAt === undefined;
  const seconds = answer.claudeSeconds + answer.toolSeconds + answer.waitSeconds;

  function handlePointerEnter() {
    onHighlight(answer.number);
  }

  function handlePointerLeave() {
    onHighlight(undefined);
  }

  return (
    <li onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} className="flex flex-col gap-1.5 rounded-lg px-2 py-2 hover:bg-interactive-hover">
      <div className="flex items-baseline gap-2">
        <span className="w-5 shrink-0 text-small tabular-nums text-passive">{answer.number}</span>
        <span className="min-w-0 flex-1 truncate text-control text-foreground">{answer.prompt}</span>
        <span className="shrink-0 text-small tabular-nums text-foreground">
          {PerformanceStats.formatSeconds(seconds)}
          {working && <span className="text-muted-foreground"> so far</span>}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 pl-7">
        <TimeSplitBar claudeSeconds={answer.claudeSeconds} toolSeconds={answer.toolSeconds} waitSeconds={answer.waitSeconds} thin />
        <p className="text-small text-pretty tabular-nums text-muted-foreground">
          {answer.toolCalls} tool {answer.toolCalls === 1 ? 'call' : 'calls'} · {SessionFigures.tokens(SessionFigures.allTokens(answer.tokens))} tokens ·{' '}
          {SessionFigures.cost(answer.cost)} · <span className="whitespace-nowrap">peak CPU {PerformanceStats.formatPercent(answer.peakCpu)}</span>
        </p>
      </div>
    </li>
  );
}
