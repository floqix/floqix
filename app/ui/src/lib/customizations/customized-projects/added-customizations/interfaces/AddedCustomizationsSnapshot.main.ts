import type { McpServerCopy } from '../../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import type { CopyProblems } from '../../../../interfaces/CopyProblems.ts';
import type { CopiableFolder } from './CopiableFolder.main.ts';

// What you've added to Claude, as it was at the moment it was read (see AddedCustomizations): the folders of
// your skills and plugins, your MCP servers, each with its config, and why each skill and plugin that
// isn't among the folders can't be copied (problems).
export interface AddedCustomizationsSnapshot {
  folders: CopiableFolder[];
  mcpServers: McpServerCopy[];
  problems: CopyProblems;
  // Whether your plugins are in it, as they aren't until Claude Code has said which you have.
  hasPlugins: boolean;
}
