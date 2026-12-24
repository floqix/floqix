import { HardwareDemo } from '@/pages/session-hardware-review/components/HardwareDemo';
import { AgentPagesTab } from './components/agent-pages-tab/AgentPagesTab';

// Option D working: a page for each agent, behind a list of them (see AgentPagesTab).
export function AgentPagesDemo() {
  return <HardwareDemo hint="Click an agent to open its page. The arrows at its top step to the next one, and Escape goes back." Tab={AgentPagesTab} />;
}
