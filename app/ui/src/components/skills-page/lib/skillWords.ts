import type { Skill } from '../../../lib/bridge.ts';

// What the Skills page says of a skill of yours, in words: in the dialog that asks before it's
// removed, what removing it does, and on its page, why Claude doesn't get it in your projects when
// another skill's folder has the same name.
export class SkillWords {
  // What the dialog asks before skill is removed.
  static removalQuestion({ name }: Skill) {
    return `Remove ${name} from Skills?`;
  }

  // What follows from removing it, said under the question.
  static removalOutcome({ path, missing }: Skill) {
    if (missing) return 'It comes off this list.';
    return `It comes off this list, and Floqix no longer gives it to Claude in your projects. Its folder stays where it is, at ${path}.`;
  }

  // Why Claude doesn't get it in your projects when it's AddedIds.isTaken.
  static folderTaken({ path }: Skill) {
    const folder = path.split(/[\\/]/).findLast((part) => part !== '');
    return `Another skill you added later has a folder called ${folder} too, so that's the one Floqix gives Claude in your projects.`;
  }
}
