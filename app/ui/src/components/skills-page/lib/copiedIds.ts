import type { McpServer, Plugin, Skill } from '../../../lib/bridge.ts';
import { CustomizationIds } from './customizationIds.ts';

// Which of what the Skills page lists Floqix copies to your projects, as FloqixFolders picks it:
// the skills, the MCP servers and the plugins that you've added yourself. Each has the ID that its
// copies are found by (see CustomizationIds). What isn't copied has none: what comes with Floqix
// or with Claude Code, what your claude.ai account or your organization gives Claude, and what
// isn't there any more. The tests run it in Node, which finds our files by their paths, with .ts.
export class CopiedIds {
  static ofSkill({ path, scope, missing }: Skill) {
    return missing || scope === 'system' ? undefined : CustomizationIds.ofSkill(path);
  }

  static ofMcpServer({ name, scope, status }: McpServer) {
    return scope === 'user' && status !== 'removed' ? CustomizationIds.ofMcpServer(name) : undefined;
  }

  static ofPlugin({ id, scope, builtIn, folder }: Plugin) {
    return folder === undefined || builtIn || scope === 'managed' ? undefined : CustomizationIds.ofPlugin(id);
  }

  // Whether skill gives its place in the projects to another of yours (list, in the order you
  // added them): of two whose folders have the same name, Floqix copies the one added last.
  static isTaken(skill: Skill, list: Skill[]) {
    const id = CopiedIds.ofSkill(skill);
    return id !== undefined && list.findLast((each) => CopiedIds.ofSkill(each) === id)?.path !== skill.path;
  }
}
