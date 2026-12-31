import { useLayoutEffect, useRef, useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';

// Over a demo's table, that some events may be missing, and why (why), as the app says it now when
// a read fails. While an SSH host is offline, it has Reconnect, as the host has on the Hosts page,
// which says Connecting until it's back (onReconnect).
interface MissingEventsRowProps {
  why: string;
  onReconnect?: () => Promise<void>;
}

export function MissingEventsRow({ why, onReconnect }: MissingEventsRowProps) {
  return (
    <MonitorRow label="Some events may be missing" detail={why}>
      {onReconnect && <ReconnectButton onReconnect={onReconnect} />}
    </MonitorRow>
  );
}

// The button that tries the host again, which goes once it's back. The focus then goes to the tab
// that it was in, if it had it.
interface ReconnectButtonProps {
  onReconnect: () => Promise<void>;
}

function ReconnectButton({ onReconnect }: ReconnectButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [connecting, setConnecting] = useState(false);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const panel = button?.closest<HTMLElement>('[role="tabpanel"]');
    return () => {
      if (button && button === document.activeElement) panel?.focus({ preventScroll: true });
    };
  }, []);

  async function handleClick() {
    if (connecting) return;
    setConnecting(true);
    await onReconnect();
    setConnecting(false);
  }

  return (
    <button ref={buttonRef} type="button" aria-disabled={connecting} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
      {connecting ? 'Connecting' : 'Reconnect'}
    </button>
  );
}
