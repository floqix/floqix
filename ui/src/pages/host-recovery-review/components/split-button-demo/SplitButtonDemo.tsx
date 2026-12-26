import { DemoHostsPage } from '../demo-hosts-page/DemoHostsPage';
import { DemoStage } from '../demo-stage/DemoStage';
import { StatusCell } from '../StatusCell';
import { SplitRecoverButton } from './components/split-recover-button/SplitRecoverButton';

// Option D: option A's button with an arrow after it, which opens the repairs you can pick from.
export function SplitButtonDemo() {
  return (
    <DemoStage hint="Click the button after the status, or the arrow beside it, which has the rest. The other rows have both too.">
      {(hosts) => (
        <DemoHostsPage
          hosts={hosts}
          unfolds
          splitButton
          statusOf={(host) => (
            <StatusCell host={host}>
              <SplitRecoverButton host={host} />
            </StatusCell>
          )}
        />
      )}
    </DemoStage>
  );
}
