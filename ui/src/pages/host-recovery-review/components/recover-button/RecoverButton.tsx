import { Refresh } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoHost } from '../../lib/demo-host/demoHost';
import { DemoStatus } from '../../lib/demoStatus';
import { BusySpinner } from '../BusySpinner';
import { FixButton } from './components/FixButton';

// The button after a host's status that gets it working again: in words, Sign in where Claude is
// signed out, and Reconnect where the app can't connect; and while nothing seems wrong, an icon
// that reconnects all the same. onPress follows a press, such as to open the host's panel. While
// the app is doing something there, a spinner takes its place.
interface RecoverButtonProps {
  host: DemoHost;
  onPress?: () => void;
}

export function RecoverButton({ host, onPress }: RecoverButtonProps) {
  const { name } = host.words;
  const { fix } = DemoStatus.of(host);

  function handleReconnect() {
    onPress?.();
    host.reconnect();
  }

  function handleSignIn() {
    onPress?.();
    host.signIn();
  }

  if (host.activity()) return <BusySpinner />;
  if (fix === 'Sign in') {
    return (
      <FixButton label={`Sign in on ${name}`} onClick={handleSignIn}>
        Sign in
      </FixButton>
    );
  }
  if (fix === 'Reconnect') {
    return (
      <FixButton label={`Reconnect ${name}`} onClick={handleReconnect}>
        Reconnect
      </FixButton>
    );
  }
  return (
    <IconButton label={`Reconnect ${name}`} tooltip="Reconnect" onClick={handleReconnect}>
      <Refresh size={14} aria-hidden="true" />
    </IconButton>
  );
}
