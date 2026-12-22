import type { Picked } from '../lib/pickedItem';
import { DemoSkillDetails } from './DemoSkillDetails';
import { McpServerDetails } from './McpServerDetails';

// The details of what's picked in a demo's list (picked), beside it: a skill's
// (DemoSkillDetails) or an MCP server's (McpServerDetails), each with its ✕ (onClose).
// Each opens afresh, as the Skills page opens a skill's.
interface PickedDetailsProps {
  picked: Picked;
  onClose: () => void;
}

export function PickedDetails({ picked, onClose }: PickedDetailsProps) {
  if (picked.kind === 'skill') return <DemoSkillDetails key={picked.skill.path} skill={picked.skill} onClose={onClose} />;
  return <McpServerDetails key={picked.server.name} server={picked.server} onClose={onClose} />;
}
