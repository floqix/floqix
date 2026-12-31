// What the + menu's list of skills (SkillList) says under them. Its tests run it in Node, which
// finds our files by their paths, with .ts.
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';

export class SkillListWords {
  // How many skills there are, as "1 skill" or "120 skills".
  static count(skills: number) {
    return `${skills} skill${skills === 1 ? '' : 's'}`;
  }

  // How many of library there are to install, and what a click does. In a session in a project,
  // that's those that are off there, as Claude has the others, but for any that couldn't be copied.
  static summary(library: SessionSkill[]) {
    const count = SkillListWords.count(library.length);
    if (!SkillListWords.isInProject(library)) return `${count} on the Skills page · Click to install or uninstall`;
    const on = library.filter((skill) => skill.isOnInProject).length;
    if (on < library.length) return `${on} of ${count} on in this project · Click ${on === 0 ? 'one' : 'another'} to install it here`;
    const all = on === 1 ? 'Your skill is on in this project' : `All ${count} are on in this project`;
    if (!library.some((skill) => skill.isCopyMissing)) return all;
    return `${all} · Click ${on === 1 ? 'it' : "one that isn't copied"} to install it here`;
  }

  // Whether library is as it is for a session in a project (see SessionSkill).
  static isInProject(library: SessionSkill[]) {
    return library.some((skill) => skill.isOnInProject !== undefined);
  }
}
