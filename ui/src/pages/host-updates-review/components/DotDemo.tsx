import { DemoHostsPage } from './DemoHostsPage';
import { StatusUpdateButton } from './StatusUpdateButton';
import { UpdateDot } from './UpdateDot';

// Option A: a dot on the Hosts row, and Update beside the status.
export function DotDemo() {
  return <DemoHostsPage SidebarMark={UpdateDot} StatusMark={StatusUpdateButton} />;
}
