import type { LinkedSkills } from '../../../../../../../host/src/linked-skills/linkedSkills.ts';
import type { ClaudeMcpServers } from '../../../claude-mcp-servers/claudeMcpServers.main.ts';
import type { SessionCustomizationsOptions } from './SessionCustomizationsOptions.main.ts';

// The same for a project on the local machine (see LocalSessionCustomizations).
export interface LocalSessionCustomizationsOptions extends SessionCustomizationsOptions {
  // The project's folder, an absolute path.
  project: string;
  claudeMcpServers: ClaudeMcpServers;
  // The links that claude loads the skills in your list through.
  links: LinkedSkills;
  // Your personal skills' folder, unless it's the one that Claude Code has.
  personal?: string;
}
