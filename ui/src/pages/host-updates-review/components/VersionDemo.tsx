import { DemoHostsPage } from './DemoHostsPage';
import { UpdateCount } from './UpdateCount';
import { VersionCell } from './VersionCell';

// Option C: a count on the Hosts row, and a Version column on the Hosts page.
export function VersionDemo() {
  return <DemoHostsPage SidebarMark={UpdateCount} VersionCell={VersionCell} />;
}
