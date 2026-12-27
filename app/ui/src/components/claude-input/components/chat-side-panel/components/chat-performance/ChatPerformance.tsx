import { Activity } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import type { Host } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';
import { SystemUsageBar } from './components/SystemUsageBar';
import { SessionReadings } from './lib/sessionReadings';
import { SystemUsage } from './lib/systemUsage';

// The CPU and memory usage of the session whose ID is tabId, on the local machine, live,
// in the side panel's Performance tab, as the user picked from a design review: a bar for
// each, of all the system has, says how much this session uses, how much the rest of the
// system does, and what's free (see SystemUsageBar). The session is its claude and
// everything running under it, such as the commands Claude runs, and the line under the
// title counts those processes, or says that nothing runs, as before the first message.
//
// It's measured only while the tab shows (shown; see SessionReadings), from nothing each
// time, which takes a second or two. A session on a host (host) runs where the app can't
// measure it yet, and the tab says so, as it says when it couldn't measure this one.
//
// Its look: the title as the Artifacts tab's (see ArtifactList), 15px semibold over a 12px
// grey line, 16px in and clear of the panel's tabs and button in its top right corner
// (see SidePanelCorner); the bars 16px apart on one white card with a hairline and 10px
// corners, as a pull request's is, 16px in and 12px inside. What it says in their place is
// in the middle, a 20px light grey pulse over 13px grey words, as the Artifacts tab is
// before Claude has made anything.
interface ChatPerformanceProps {
  tabId: number;
  host?: Host;
  shown: boolean;
}

export function ChatPerformance({ tabId, host, shown }: ChatPerformanceProps) {
  const reading = SessionReadings.useSessionReading(tabId, shown && !host);
  const usage = reading?.usage;

  // Why there's nothing to show, if there isn't.
  function unmeasured() {
    if (host) return `This session runs on ${host.name}. Floqix can’t measure its CPU and memory usage there yet.`;
    if (reading && !usage) return 'Floqix couldn’t measure this session’s CPU and memory usage. It’s still trying.';
    return undefined;
  }

  // What the line under the title says.
  function processes() {
    if (unmeasured()) return 'Not measured';
    if (!usage) return 'Measuring…';
    const count = usage.session.processes;
    if (count === 0) return 'Nothing running';
    return `${count} ${count === 1 ? 'process' : 'processes'}`;
  }

  return (
    <div className="flex h-full flex-col">
      <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
        <h2 className="text-subtitle text-foreground">Performance</h2>
        <p className="text-small text-muted-foreground tabular-nums">{processes()}</p>
      </header>
      {unmeasured() ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
          <Activity size={20} aria-hidden="true" className="text-passive" />
          <p className="max-w-[300px] text-control text-muted-foreground">{unmeasured()}</p>
        </div>
      ) : (
        <div className="mx-4 flex shrink-0 flex-col gap-4 rounded-[10px] border border-border bg-card p-3">
          <SystemUsageBar title="CPU" usage={usage ? SystemUsage.cpu(usage) : undefined} format={FigureFormat.percent} />
          <SystemUsageBar title="Memory" usage={usage ? SystemUsage.memory(usage) : undefined} format={FigureFormat.bytes} />
        </div>
      )}
    </div>
  );
}
