import { DemoHostsPage } from './DemoHostsPage';
import { UpdateArrow } from './UpdateArrow';
import { UpdatePopover } from './UpdatePopover';

// Option B: an arrow on the Hosts row, and one after the host's name that opens a panel.
export function ArrowDemo() {
  return <DemoHostsPage SidebarMark={UpdateArrow} NameMark={UpdatePopover} />;
}
