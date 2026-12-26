import { DemoHostsPage } from './demo-hosts-page/DemoHostsPage';
import { DemoStage } from './demo-stage/DemoStage';
import { RecoverButton } from './recover-button/RecoverButton';
import { StatusCell } from './StatusCell';

// Option A: the button after the status does it all, and the row unfolds to say what it needs.
export function ReconnectRowDemo() {
  return (
    <DemoStage hint="Click the button after the status. The ↻ on the other rows works too, where nothing is wrong.">
      {(hosts) => (
        <DemoHostsPage
          hosts={hosts}
          unfolds
          statusOf={(host) => (
            <StatusCell host={host}>
              <RecoverButton host={host} />
            </StatusCell>
          )}
        />
      )}
    </DemoStage>
  );
}
