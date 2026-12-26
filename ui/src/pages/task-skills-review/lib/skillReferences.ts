import type { SlashCommand } from '@/lib/bridge';
import { EditDistance } from './editDistance';
import type { SkillReference } from './interfaces/SkillReference';

// The skills a task's description names, for the demos to mark: each /name at the start
// of the text or after a space, a line break or a bracket, without the punctuation that
// ends a sentence after it. A path, such as /etc/hosts, isn't one, and neither is a /word
// that's no skill's name, unless it's within two letters of one, a typo, or is written as
// a skill's name is, with - _ or : in it, as /health isn't and /ui_ux_design is.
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
      const end = start + 1 + name.length;
      if (text[start + 1 + found[2].length] === '/') return [];
      const reference = SkillReferences.of(name, skills);
      return reference ? [{ start, end, name, ...reference }] : [];
    });
  }

  private static of(name: string, skills: SlashCommand[]): Pick<SkillReference, 'status' | 'skill' | 'suggestion'> | undefined {
    const lower = name.toLowerCase();
    const skill = skills.find((each) => each.name.toLowerCase() === lower);
    if (skill) return { status: 'skill', skill };
    const suggestion = SkillReferences.closest(lower, skills);
    if (suggestion) return { status: 'typo', suggestion };
    return SkillReferences.SKILL_LIKE.test(name) ? { status: 'unknown' } : undefined;
  }

  private static closest(name: string, skills: SlashCommand[]) {
    if (name.length < SkillReferences.SHORTEST_TYPO) return undefined;
    const near = skills
      .map((skill) => ({ skill, distance: EditDistance.between(name, skill.name.toLowerCase()) }))
      .filter((each) => each.distance <= SkillReferences.MOST_TYPOS)
      .sort((a, b) => a.distance - b.distance);
    return near[0]?.skill;
  }
}
