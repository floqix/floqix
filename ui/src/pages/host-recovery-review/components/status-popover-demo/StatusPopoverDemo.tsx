import { DemoHostsPage } from '../demo-hosts-page/DemoHostsPage';
import { DemoStage } from '../demo-stage/DemoStage';
import { StatusPopover } from './components/StatusPopover';

// Option C: the status itself is what you press, and opens what's behind it, with the fix.
export function StatusPopoverDemo() {
  return (
    <DemoStage hint="Click the status. Those of the other rows open too, where nothing is wrong.">
      {(hosts) => <DemoHostsPage hosts={hosts} statusOf={(host) => <StatusPopover host={host} />} />}
    </DemoStage>
  );
}
