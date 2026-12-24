import { HardwareDemo } from '@/pages/session-hardware-review/components/HardwareDemo';
import { SplitGraphTab } from './components/split-graph-tab/SplitGraphTab';

// Option B working: one graph of the session split by agent, in colour, which splits an
// agent by its processes as you open it (see SplitGraphTab).
export function SplitGraphDemo() {
  return <HardwareDemo hint="Open an agent to split the graph by its processes. Point at a row, or at the graph." Tab={SplitGraphTab} />;
}
