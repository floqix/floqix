import { useEffect, useRef, type ComponentType, type KeyboardEvent } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SidePanelSection } from '@/components/common/SidePanel';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import type { PanelHealthProps } from '../lib/interfaces/PanelHealthProps';

// The panel beside a demo's table, for the host whose name you clicked (host), as the Hosts
// page has it (see HostPanel): what the option says of how the host is doing (Health), then
// its sessions and its projects. Where the demo hasn't room for both, it takes the table's
// place, and the focus. Its ✕ closes it, and so does Escape.
interface DemoHostPanelProps extends PanelHealthProps {
  Health: ComponentType<PanelHealthProps>;
  onClose: () => void;
}

export function DemoHostPanel({ Health, onClose, ...health }: DemoHostPanelProps) {
  const { host } = health;
  const panelRef = useRef<HTMLElement>(null);

  // What had the focus, a button in the table, has gone with it when the panel takes its
  // place.
  useEffect(() => {
    if (document.activeElement?.checkVisibility() === false) panelRef.current?.focus();
  }, []);

  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose();
  }

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      aria-label={host.name}
      onKeyDown={handleKeyDown}
      className="flex w-80 shrink-0 flex-col gap-6 overflow-y-auto border-l border-border p-4 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] @max-2xl:w-full @max-2xl:border-l-0"
    >
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h5 className="truncate text-subtitle text-foreground">{host.name}</h5>
          <p className="truncate text-small text-muted-foreground">{host.where}</p>
        </div>
        <IconButton label="Close panel" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <Health {...health} />
      <SidePanelSection title="Sessions">
        <ul className="flex flex-col">
          {host.sessions.map((session) => (
            <li key={session.id} className="flex h-8 min-w-0 items-center gap-1.5 text-control text-foreground">
              <StatusIndicator state={SessionStates.of(session)} />
              <span className="min-w-0 truncate">{session.title}</span>
              <span className="ml-auto shrink-0 text-small text-muted-foreground">{SessionWords.of(session)}</span>
            </li>
          ))}
        </ul>
      </SidePanelSection>
      <SidePanelSection title="Projects">
        <p className="text-control text-foreground">{host.projects.join(', ')}</p>
      </SidePanelSection>
    </aside>
  );
}
