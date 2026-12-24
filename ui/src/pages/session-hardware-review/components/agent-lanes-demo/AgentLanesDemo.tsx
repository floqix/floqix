import { HardwareDemo } from '@/pages/session-hardware-review/components/HardwareDemo';
import { AgentLanesTab } from './components/agent-lanes-tab/AgentLanesTab';

// Option C working: a lane for each agent on one timeline (see AgentLanesTab).
export function AgentLanesDemo() {
  return <HardwareDemo hint="Point along the lanes to see what each agent ran and took at one moment. Open a lane for its processes." Tab={AgentLanesTab} />;
}
