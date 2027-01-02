import type { Plugin, Skill } from './bridge.ts';
import { CustomizationIds } from './customizationIds.ts';

// Which of the skills and plugins on the Skills page you've added yourself, each by its ID (see
// CustomizationIds). Those are the ones that Floqix gives Claude in your projects (see
// CustomizedProjects), and that each project has a switch for. The others have no ID here: what comes
// with Floqix or with Claude Code, what your organization gives Claude, and what isn't there any more.
// The tests run it in Node, which finds our files by their paths, with .ts.
export class AddedIds {
  static ofSkill({ path, scope, missing }: Skill) {
    return missing || scope === 'system' ? undefined : CustomizationIds.ofSkill(path);
  }

  static ofPlugin({ id, scope, builtIn, folder }: Plugin) {
    return folder === undefined || builtIn || scope === 'managed' ? undefined : CustomizationIds.ofPlugin(id);
  }

  // Whether skill gives its place in the projects to another of yours (list, in the order you
  // added them): of two whose folders have the same name, Claude gets the one you added last.
  static isTaken(skill: Skill, list: Skill[]) {
    const id = AddedIds.ofSkill(skill);
    return id !== undefined && list.findLast((each) => AddedIds.ofSkill(each) === id)?.path !== skill.path;
  }
}
