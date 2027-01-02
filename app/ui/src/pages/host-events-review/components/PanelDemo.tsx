import { useState } from 'react';
import { PanelRight } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { BusPanel } from './BusPanel';
import { DemoFrame } from './DemoFrame';
import { DemoPage } from './DemoPage';
import { HealthCard } from './HealthCard';
import { HostBar } from './HostBar';
import { HostSummary } from './HostSummary';

// The look of Events: a quiet button, as PageButtons.QUIET_SM is, which keeps its hover fill, darker,
// while the panel is open, as the chat's button for its side panel does (see SidePanelToggle). Kept
// whole for Tailwind to find.
const TOGGLE =
  'relative isolate inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-small whitespace-nowrap text-muted-foreground outline-none select-none transition-[color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 aria-pressed:text-foreground aria-pressed:before:inset-0 aria-pressed:before:bg-interactive-active aria-pressed:before:opacity-100 motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// Option D: the host's events in a panel beside its page, which a button at the page's top right
// opens.
export function PanelDemo() {
  return (
    <DemoFrame hint="Press Events, at the top right, then click an event. All events goes back to the list.">
      {(host) => <PanelPage host={host} />}
    </DemoFrame>
  );
}

// The host's page (host), as it is now, with Events in the bar over it. While the panel is open, the
// button shows pressed, and closes it.
interface PanelPageProps {
  host: DemoHost;
}

function PanelPage({ host }: PanelPageProps) {
  const [open, setOpen] = useState(false);

  function handleToggle() {
    setOpen(!open);
  }

  function handleClose() {
    setOpen(false);
  }

  return (
    <DemoPage
      name={host.listing().name}
      bar={
        <HostBar host={host}>
          <button type="button" aria-pressed={open} onClick={handleToggle} className={TOGGLE}>
            <PanelRight size={14} aria-hidden="true" className="shrink-0" />
            Events
          </button>
        </HostBar>
      }
      panel={open ? (covering) => <BusPanel host={host} covering={covering} onClose={handleClose} /> : undefined}
    >
      <HostSummary host={host} />
      <HealthCard host={host} />
    </DemoPage>
  );
}
