import type { CustomizationNames } from './interfaces/CustomizationNames.ts';

// The IDs of what you've added to Claude: each its kind and what it's called, such as skills/deploy.
// Each project is saved with those of what's off in it (see ProjectSwitches), so what an ID looks like
// can't change. The page and the main process both go by them, so Node runs it too.
export class CustomizationIds {
  // The ID of the skill in folder, an absolute path, by what its folder is called.
  static ofSkill(folder: string) {
    return `skills/${folder.split(/[\\/]/).findLast((part) => part !== '')}`;
  }

  // The ID of the plugin that Claude Code knows by id, such as review@acme.
  static ofPlugin(id: string) {
    return `plugins/${id}`;
  }

  // Whether id is a plugin's.
  static isOfPlugin(id: string) {
    return id.startsWith(CustomizationIds.ofPlugin(''));
  }

  // The ID of the MCP server called name.
  static ofMcpServer(name: string) {
    return `mcpServers/${name}`;
  }

  // What those with the IDs in ids are called, by their kind.
  static named(ids: string[]): CustomizationNames {
    const ofKind = (kind: string) => ids.filter((id) => id.startsWith(kind)).map((id) => id.slice(kind.length));
    return { skills: ofKind('skills/'), plugins: ofKind('plugins/'), mcpServers: ofKind('mcpServers/') };
  }
}
