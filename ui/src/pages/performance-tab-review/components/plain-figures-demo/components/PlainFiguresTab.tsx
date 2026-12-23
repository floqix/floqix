import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { TimeSplitBar } from '@/pages/performance-tab-review/components/TimeSplitBar';
import { ContextTone } from '@/pages/performance-tab-review/lib/contextTone';
import type { ProcessFigure } from '@/pages/performance-tab-review/lib/interfaces/ProcessFigure';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { SessionFigures } from '@/pages/performance-tab-review/lib/sessionFigures';

// Option D's Performance tab, on the made-up session (simulation): plain figures, drawn
// with the Performance page's own sections, rows and table (see MonitorSection, MonitorRow
// and MonitorTable), and no graphs. This chat: how long Claude worked, where that time
// went, its tool calls, tokens, cost and context window; This chat's processes: claude and
// everything it runs, each with its CPU and memory now; This computer: its CPU and memory.
//
// Its look: the line in 12px grey, 16px in; then the Performance page's sections, 32px
// apart, 8px in from the panel's edges, scrolling under the line with a thin scrollbar.
interface PlainFiguresTabProps {
  simulation: PerformanceSimulation;
}

export function PlainFiguresTab({ simulation }: PlainFiguresTabProps) {
  const totals = simulation.totals();
  const context = simulation.context();
  const latest = simulation.latest();
  const columns: MonitorColumn<ProcessFigure>[] = [
    {
      header: 'Process',
      cell: (row) => (
        <>
          {row.name}
          <span className="block text-muted-foreground">{row.detail}</span>
        </>
      ),
    },
    { header: 'CPU', width: 64, cell: (row) => PerformanceStats.formatPercent(row.cpu) },
    { header: 'Memory', width: 80, cell: (row) => <span className="font-medium">{PerformanceStats.formatBytes(row.memory)}</span> },
  ];

  return (
    <div className="flex h-full flex-col">
      <p className="shrink-0 px-4 pb-3 text-small text-muted-foreground">
        This chat, open {PerformanceStats.formatSeconds(totals.openSeconds)} · read every 2 s
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <MonitorSection title="This chat">
          <MonitorRow label="Claude worked" detail={`On ${totals.answers} answers, with ${PerformanceStats.formatCount(totals.requests)} requests to the model`}>
            {PerformanceStats.formatSeconds(totals.workingSeconds)}
          </MonitorRow>
          <MonitorRow
            label="Where the time went"
            detail={
              <span className="mt-1.5 block">
                <TimeSplitBar claudeSeconds={totals.claudeSeconds} toolSeconds={totals.toolSeconds} waitSeconds={totals.waitSeconds} legend />
              </span>
            }
          />
          <MonitorRow label="Tool calls" detail={`${totals.failedCalls} failed`}>
            {PerformanceStats.formatCount(totals.toolCalls)}
          </MonitorRow>
          <MonitorRow label="Tokens" detail={`${PerformanceStats.formatPercent(SessionFigures.cacheShare(totals.tokens))} read from the cache`}>
            {SessionFigures.tokens(SessionFigures.allTokens(totals.tokens))}
          </MonitorRow>
          <MonitorRow label="Cost" detail="At API prices">
            {SessionFigures.cost(totals.cost)}
          </MonitorRow>
          <MonitorRow
            label="Context window"
            detail={`${SessionFigures.tokens(context.used)} of ${SessionFigures.tokens(context.window)} tokens`}
            tone={ContextTone.of(context)}
          >
            {PerformanceStats.formatPercent(ContextTone.percent(context))}
          </MonitorRow>
        </MonitorSection>

        <MonitorSection
          title="This chat’s processes"
          description="claude and everything it runs: how busy each was over the last 2 s, as a share of the whole computer, and its memory."
          action={
            <span className="text-small tabular-nums text-muted-foreground">
              {PerformanceStats.formatPercent(latest.sessionCpu)} CPU · {PerformanceStats.formatBytes(latest.sessionMemory)}
            </span>
          }
        >
          <MonitorTable label="This chat’s processes" columns={columns} rows={[...simulation.processes()]} rowKey={(row) => row.key} />
        </MonitorSection>

        <MonitorSection title="This computer">
          <MonitorRow label="CPU" detail={`All ${PerformanceSimulation.CORES} cores`}>
            {PerformanceStats.formatPercent(latest.computerCpu)}
          </MonitorRow>
          <MonitorRow
            label="Memory"
            detail={`${PerformanceStats.formatBytes(latest.computerMemory)} of ${PerformanceStats.formatBytes(PerformanceSimulation.COMPUTER_MEMORY)}`}
          >
            {PerformanceStats.formatPercent((100 * latest.computerMemory) / PerformanceSimulation.COMPUTER_MEMORY)}
          </MonitorRow>
        </MonitorSection>
      </div>
    </div>
  );
}
