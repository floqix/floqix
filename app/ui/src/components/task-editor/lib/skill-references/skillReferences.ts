import type { SlashCommand } from '../../../../lib/bridge.ts';
import { EditDistance } from './editDistance.ts';
import type { SkillReference } from '../interfaces/SkillReference.ts';

// The skills a task's description names, for its page to mark: each /name at the start of
// the text or after a space, a line break or a bracket, without the punctuation that ends a
// sentence after it. A path, such as /etc/hosts, isn't one, and neither is a /word that's
// no skill's name, unless it's within two letters of one, a typo, or is written as a
// skill's name is, with - _ or : in it, as /health isn't and /ui_ux_design is. A typo of a
// skill that comes with Claude Code has to be written so too: every project has those, and
// some have a plain word for a name, such as run, which /runs, a route, is close to. Its
// tests run it in Node, which finds our files by their paths, with .ts.
export class SkillReferences {
  private static readonly REFERENCE = /(^|[\s(["'])\/([A-Za-z0-9][\w:.-]*)/g;
  private static readonly TRAILING = /[.:-]+$/;
  private static readonly SKILL_LIKE = /[-_:]/;
  private static readonly MOST_TYPOS = 2;
  private static readonly SHORTEST_TYPO = 4;

  // Those in text, in order, against the skills the task's project has (skills).
  static in(text: string, skills: SlashCommand[]): SkillReference[] {
    return Array.from(text.matchAll(SkillReferences.REFERENCE)).flatMap((found) => {
      const name = found[2].replace(SkillReferences.TRAILING, '');
      const start = found.index + found[1].length;
      if (text[start + 1 + found[2].length] === '/') return [];
      const reference = SkillReferences.of(name, skills);
      return reference ? [{ start, end: start + 1 + name.length, name, ...reference }] : [];
    });
  }

  // What a card says of the skill named name, which a chip holds, against skills: the
  // skill, a typo of one, or neither, whatever the name looks like, as a chip was a skill
  // (see SkillMatch).
  static of(name: string, skills: SlashCommand[]) {
    const lower = name.toLowerCase();
    const skill = skills.find((each) => each.name.toLowerCase() === lower);
    if (skill) return { skill };
    const suggestion = SkillReferences.closest(lower, skills);
    if (suggestion) return { suggestion };
    return SkillReferences.SKILL_LIKE.test(name) ? {} : undefined;
  }

  // The one of skills that name, in lower case, is a typo of, the closest of those it could
  // be, or undefined when it's no typo.
  private static closest(name: string, skills: SlashCommand[]) {
    if (name.length < SkillReferences.SHORTEST_TYPO) return undefined;
    const near = skills
      .filter((skill) => skill.kind !== 'builtin' || SkillReferences.SKILL_LIKE.test(name))
      .map((skill) => ({ skill, distance: EditDistance.between(name, skill.name.toLowerCase()) }))
      .filter((each) => each.distance <= SkillReferences.MOST_TYPOS)
      .sort((a, b) => a.distance - b.distance);
    return near[0]?.skill;
  }
}
