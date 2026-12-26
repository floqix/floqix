import { useEffect, type KeyboardEvent } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanelSection } from '@/components/common/SidePanel';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import type { DemoHost } from '../../../lib/demo-host/demoHost';
import { KeptFocus } from '../../../lib/keptFocus';
import { CheckList } from '../../CheckList';
import { NoticeLine } from '../../NoticeLine';
import { StatusCell } from '../../StatusCell';

// The panel beside a demo's table for a host, as the Hosts page has it (see HostPanel), with
// Reconnect at its top and every check under Status, and then what's left to do; its sessions,
// with what Claude is doing in each; and its projects. In a narrow frame it takes the table's
// place. It takes the focus then, and when what you pressed goes on in it (takesFocus). Its ✕
// closes it (onClose), and so does Escape.
interface DemoHostPanelProps {
  host: DemoHost;
  takesFocus: boolean;
  onClose: () => void;
}

export function DemoHostPanel({ host, takesFocus, onClose }: DemoHostPanelProps) {
  const focus = KeptFocus.useKeptFocus<HTMLElement>();
  const { name, where } = host.words;

  // As it opens. What opened it has gone with the table where the panel took its place.
  useEffect(() => {
    if (takesFocus || document.activeElement?.checkVisibility() === false) focus.region.current?.focus({ preventScroll: true });
  }, [focus]);

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose();
  }

  function handleReconnect() {
    host.reconnect();
  }

  return (
    <aside
      ref={focus.region}
      tabIndex={-1}
      aria-label={name}
      onKeyDown={handleKeyDown}
      className="relative flex w-84 shrink-0 flex-col gap-6 overflow-y-auto border-l border-border p-4 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @max-2xl:w-full @max-2xl:border-l-0"
    >
      <header className="flex flex-col items-start gap-3">
        <div className="flex w-full items-start gap-2">
          <div className="min-w-0 flex-1">
            <h5 className="truncate text-subtitle text-foreground">{name}</h5>
            <p className="truncate text-small text-muted-foreground">{where}</p>
          </div>
          <IconButton label="Close panel" onClick={handleClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </div>
        <button type="button" disabled={host.activity() !== undefined} onClick={handleReconnect} className={PageButtons.SECONDARY_SM}>
          Reconnect
        </button>
      </header>
      <SidePanelSection title="Status">
        <StatusCell host={host} />
        <div className="flex flex-col gap-2 pt-1">
          <CheckList host={host} />
          <NoticeLine host={host} />
        </div>
      </SidePanelSection>
      <SidePanelSection title="Sessions">
        {host.isOffline() && <p className="text-small text-muted-foreground">As the app last had them.</p>}
        <ul className="flex flex-col">
          {host
            .sessions()
            .tabs()
            .map((session) => (
              <li key={session.id} className="flex h-8 min-w-0 items-center gap-1.5 text-control text-foreground">
                <StatusIndicator state={SessionStates.of(session)} />
                <span className="min-w-0 truncate">{session.title}</span>
                <span className="ml-auto shrink-0 text-small text-muted-foreground">{SessionWords.of(session)}</span>
              </li>
            ))}
        </ul>
      </SidePanelSection>
      <SidePanelSection title="Projects">
        <p className="text-control text-foreground">web-shop</p>
      </SidePanelSection>
    </aside>
  );
}
