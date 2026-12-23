import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import type { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';

// The chat beside the side panel in a demo, on the made-up session (simulation), still
// but for what moves with it: the end of Claude's last reply, your message, and under it
// the chat's own working row while Claude works on it, naming the step it's on, such as
// "Running npm test", or "Worked for" once it's done; then the text box, with the context
// meter that shows how full the context window is. Drawn with the chat's own text styles,
// bubble and working row (see UserMessage and ThinkingRow), 32px in.
interface ChatColumnProps {
  simulation: PerformanceSimulation;
}

export function ChatColumn({ simulation }: ChatColumnProps) {
  const answer = simulation.answers().at(-1);
  const working = simulation.answerNow();
  const phase = simulation.phase();

  return (
    <div className="flex min-w-0 flex-1 flex-col select-none">
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-8 pt-12 pb-4">
        <p className="text-reply text-foreground">
          The race is gone: an upload now retries only after its socket has closed, and the suite passed 20 runs out of 20.
        </p>
        {answer && (
          <div className="flex flex-col items-end">
            <div className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground">
              <p>{answer.prompt}</p>
            </div>
          </div>
        )}
        {working ? (
          <ThinkingRow startedAt={simulation.timeOf(working.startedAt)} stepText={phase.kind === 'claude' ? undefined : phase.label} />
        ) : (
          answer?.endedAt !== undefined && (
            <p className="flex h-7 items-center gap-1 text-label text-chat-muted">
              Worked for <span className="tabular-nums">{SessionFigures.shortDuration(answer.endedAt - answer.startedAt)}</span>
            </p>
          )
        )}
      </div>
      <div className="px-4 pb-4">
        <div className="rounded-2xl border bg-card">
          <p className="mx-3 mt-3 px-4 py-2 text-prompt text-muted-foreground">Reply to Claude…</p>
          <div className="flex items-center justify-end gap-1.5 px-3 pb-3">
            <span className="text-small text-muted-foreground">Opus 5.5</span>
            <ContextMeter context={simulation.context()} />
          </div>
        </div>
      </div>
    </div>
  );
}
