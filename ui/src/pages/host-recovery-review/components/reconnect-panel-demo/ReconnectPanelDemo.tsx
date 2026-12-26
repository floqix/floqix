import { useEffect, useRef, useState } from 'react';
import type { DemoHost } from '../../lib/demo-host/demoHost';
import type { DemoHosts } from '../../lib/demoHosts';
import type { DemoKind } from '../../lib/demoScenario';
import { DemoHostsPage } from '../demo-hosts-page/DemoHostsPage';
import { DemoStage } from '../demo-stage/DemoStage';
import { RecoverButton } from '../recover-button/RecoverButton';
import { StatusCell } from '../StatusCell';
import { DemoHostPanel } from './components/DemoHostPanel';

// Option B: the button after the status opens the host's panel, which goes through every check.
export function ReconnectPanelDemo() {
  return (
    <DemoStage
      hint="Click the button after the status, or a name, which opens the same panel. The ↻ on the other rows works too."
      narrowHint="This demo is narrow, so the panel covers the table, as it does in a narrow window."
    >
      {(hosts) => <ReconnectInPanel hosts={hosts} />}
    </DemoStage>
  );
}

interface ReconnectInPanelProps {
  hosts: DemoHosts;
}

function ReconnectInPanel({ hosts }: ReconnectInPanelProps) {
  const [opened, setOpened] = useState<DemoKind | undefined>(undefined);
  // Whether a button opened the panel, so that what you pressed goes on there.
  const [goesOn, setGoesOn] = useState(false);
  // What opened the panel, and its row.
  const openedFromRef = useRef<(HTMLElement | null)[]>([]);
  const open = hosts.of(opened);

  // As the panel closes, the focus goes back to what opened it, or to its row if that has gone
  // since, as Sign in has once you've signed in.
  useEffect(() => {
    if (opened === undefined) openedFromRef.current.find((each) => each?.isConnected)?.focus();
  }, [opened]);

  function openPanel(host: DemoHost, byButton: boolean) {
    const pressed = document.activeElement;
    openedFromRef.current = pressed instanceof HTMLElement ? [pressed, pressed.closest('tr')] : [];
    setGoesOn(byButton);
    setOpened(host.kind);
  }

  function handleToggle(host: DemoHost) {
    if (host.kind === opened) setOpened(undefined);
    else openPanel(host, false);
  }

  function handleClose() {
    setOpened(undefined);
  }

  return (
    <DemoHostsPage
      hosts={hosts}
      opened={opened}
      onToggle={handleToggle}
      statusOf={(host) => (
        <StatusCell host={host}>
          <RecoverButton host={host} onPress={() => openPanel(host, true)} />
        </StatusCell>
      )}
      panel={open && <DemoHostPanel key={open.kind} host={open} takesFocus={goesOn} onClose={handleClose} />}
    />
  );
}
