import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { Refresh, Spinner } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { LoopAnimation } from '@/lib/loopAnimation';
import { DemoHealthRun } from '../lib/demoHealthRun';
import { DemoHosts } from '../lib/demoHosts';
import { HealthWords, type HealthState } from '../lib/healthWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { PanelHealthProps } from '../lib/interfaces/PanelHealthProps';
import { DemoHostPanel } from './DemoHostPanel';
import { DemoHostTable } from './DemoHostTable';
import { ProblemChips } from './ProblemChips';

// How wide a demo is once its panel fits beside its table, in px: Tailwind's @2xl.
const ROOM_FOR_PANEL = 672;

// The Hosts page in a demo, in a frame, with the same hosts in each: its heading, the line
// that says what's wrong and when the hosts were checked, a button that checks them all
// again, the table (DemoHostTable), with a column for each part of a host or Status alone
// (byPart), and a host's panel beside it (DemoHostPanel), with the option's own section
// (Health). Where the panel fits, it's open from the start, on the host that something is
// wrong on, but beside a column for each part, as it leaves them no room; in a narrow frame,
// it takes the table's place once you open it.
//
// Over the frame is what to look at (hint), and under it, what's wrong on that host
// (ProblemChips), and what a button would have done outside a review. A screen reader hears
// how the host is doing each time it changes.
interface DemoHostsPageProps {
  hint: string;
  byPart?: boolean;
  Health: ComponentType<PanelHealthProps>;
}

export function DemoHostsPage({ hint, byPart = false, Health }: DemoHostsPageProps) {
  const run = DemoHealthRun.useDemoHealthRun();
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const frameRef = useRef<HTMLDivElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [closedKey, setClosedKey] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const hosts = DemoHosts.all(run.hasStopped());
  const open = hosts.find((host) => host.key === openKey);
  const { words, reason } = HealthWords.summaryOf(run.state());

  useLayoutEffect(() => {
    if (!byPart && (frameRef.current?.clientWidth ?? 0) >= ROOM_FOR_PANEL) setOpenKey(DemoHosts.TROUBLED);
  }, []);

  // Closing the panel puts the focus back on the name that opened it.
  useEffect(() => {
    if (closedKey) frameRef.current?.querySelector<HTMLElement>(`[data-host="${closedKey}"]`)?.focus();
  }, [closedKey]);

  function stateOf(host: DemoHost): HealthState {
    return host.key === DemoHosts.TROUBLED ? run.state() : 'healthy';
  }

  function handleClose() {
    setClosedKey(openKey);
    setOpenKey(null);
  }

  function handleToggle(host: DemoHost) {
    setClosedKey(null);
    setOpenKey(host.key === openKey ? null : host.key);
  }

  // As on the Hosts page now, what goes on in the panel opens it.
  function handleFix(host: DemoHost) {
    if (['rejected', 'not-installed', 'not-responding'].includes(run.state())) {
      setClosedKey(null);
      setOpenKey(host.key);
    }
    run.fix();
  }

  function handlePick(state: HealthState) {
    setNote('');
    run.pick(state);
  }

  function handleCopy() {
    setNote("Copy doesn't reach your clipboard in this preview.");
  }

  return (
    <div className="relative flex flex-col gap-3">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div ref={frameRef} className="@container flex h-[500px] overflow-hidden rounded-lg border border-border bg-background">
        <section
          aria-label="Hosts"
          className={`@container min-w-0 flex-1 overflow-y-auto px-4 pt-4 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] ${open ? '@max-2xl:hidden' : ''}`}
        >
          <header className="flex items-start justify-between gap-2 pb-2">
            <div className="min-w-0">
              <h4 className="text-subtitle text-foreground">Hosts</h4>
              <p className="text-control text-pretty text-muted-foreground">
                {HealthWords.pageLineOf(hosts.length, run.state(), run.checked())}
              </p>
            </div>
            <IconButton
              label="Check every host again"
              tooltip="Check every host again"
              disabled={!run.canCheck() && !run.isRechecking()}
              onClick={run.checkAgain}
            >
              {run.isRechecking() ? (
                <Spinner ref={spin} size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" />
              ) : (
                <Refresh size={14} aria-hidden="true" />
              )}
            </IconButton>
          </header>
          <DemoHostTable hosts={hosts} byPart={byPart} stateOf={stateOf} open={openKey} onToggle={handleToggle} onFix={handleFix} />
        </section>
        {open && <DemoHostPanel key={open.key} host={open} state={stateOf(open)} run={run} Health={Health} onCopy={handleCopy} onClose={handleClose} />}
      </div>
      <ProblemChips name={DemoHosts.TROUBLED} state={run.state()} onPick={handlePick} />
      <p aria-live="polite" className="min-h-4 text-small text-muted-foreground">
        {note}
      </p>
      <p role="status" className="sr-only">
        {`${DemoHosts.TROUBLED}: ${[words, reason].filter(Boolean).join(', ')}`}
      </p>
    </div>
  );
}
