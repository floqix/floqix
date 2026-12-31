import type { FloqixFolderContents } from '../../../../../host/src/protocol/interfaces/FloqixFolderContents.ts';

// The IDs of what you've added to Claude that Floqix copies to your projects (see FloqixFolders):
// each its kind and what its copies are called, such as skills/deploy. A project's .floqix folder
// has its copies by the same IDs (see CopyIds in app/host/src/floqix-folder/), so the page can
// tell which of them are copies of what it shows. Node runs it too, for the main process.
export class CustomizationIds {
  // The ID of the skill in folder, an absolute path, whose copies are called what its folder is.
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

  // The IDs of all that a project's .floqix folder has copies of (its contents).
  static of({ skills, plugins, mcpServers }: FloqixFolderContents) {
    return [...skills.map(CustomizationIds.ofSkill), ...plugins.map(CustomizationIds.ofPlugin), ...mcpServers.map(CustomizationIds.ofMcpServer)];
  }

  // What has the IDs in ids, as a project's .floqix folder would have it (see of).
  static named(ids: string[]): FloqixFolderContents {
    const ofKind = (kind: string) => ids.filter((id) => id.startsWith(kind)).map((id) => id.slice(kind.length));
    return { skills: ofKind('skills/'), plugins: ofKind('plugins/'), mcpServers: ofKind('mcpServers/') };
  }
}
