// How the + menu's list of skills (SkillList) orders them, and finds the ones you type.
// Its tests run it in Node, which finds our files by their paths, with .ts.
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';

export class SearchSkills {
  // Skills A to Z, by name, then by folder.
  static sortedByName(skills: SessionSkill[]) {
    return [...skills].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  }

  // The skills that match query, best first, then A to Z; all of them, A to Z, when query
  // is empty.
  static search(skills: SessionSkill[], query: string): SessionSkill[] {
    const typed = query.trim().toLowerCase();
    if (!typed) return SearchSkills.sortedByName(skills);
    const scored: { skill: SessionSkill; score: number }[] = [];
    for (const skill of SearchSkills.sortedByName(skills)) {
      const value = SearchSkills.score(skill, typed);
      if (value !== undefined) scored.push({ skill, score: value });
    }
    // A stable sort, so skills that match as well stay A to Z.
    return scored.sort((a, b) => a.score - b.score).map((each) => each.skill);
  }

  // How well a skill matches what was typed (query, in lower case and trimmed): lower is
  // better, and undefined is no match. Its name counts before what it's for, so typing
  // "pdf" puts pdf-extract and pdf-forms above a skill that only mentions PDFs: first a
  // name that is what was typed, then one that starts with it, then one with it at the
  // start of a part (after a -, _, : or .), then one with it anywhere; then a skill whose
  // description has every word typed. Spaces typed count as hyphens in a name, so "pdf
  // forms" finds pdf-forms.
  private static score(skill: SessionSkill, query: string): number | undefined {
    const name = skill.name.toLowerCase();
    const typed = query.replace(/\s+/g, '-');
    if (name === typed) return 0;
    if (name.startsWith(typed)) return 1;
    if (['-', '_', ':', '.'].some((mark) => name.includes(mark + typed))) return 2;
    if (name.includes(typed)) return 3;
    const description = skill.description.toLowerCase();
    if (query.split(/\s+/).every((word) => description.includes(word))) return 4;
    return undefined;
  }
}
