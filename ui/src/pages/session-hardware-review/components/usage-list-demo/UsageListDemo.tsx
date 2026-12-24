import { HardwareDemo } from '@/pages/session-hardware-review/components/HardwareDemo';
import { UsageListTab } from './components/usage-list-tab/UsageListTab';

// Option A working: the session's CPU and memory over one list of what uses them (see
// UsageListTab).
export function UsageListDemo() {
  return <HardwareDemo hint="Open a row. Point at one to see its share in the graphs, or at a graph to see who used it then." Tab={UsageListTab} />;
}
