// The rows of the + menu's list of skills (SkillList): the skills in their order, under the
// headings of their groups, or the ones that match what you type. Its tests run it in Node,
// which finds our files by their paths, with .ts.
import type { SessionSkill } from '../../../../../../../../../lib/bridge.ts';
import type { SkillListEntry } from './skillListEntry.ts';
import { SkillListHeading } from './skillListHeading.ts';
import { SkillListSkill } from './skillListSkill.ts';
import { SkillListWords } from './skillListWords.ts';

export class SkillListEntries {
  // How many skills used lately the list shows.
  private static readonly RECENT = 5;

  // The list's rows for what's typed (query), from the skills on the Skills page
  // (library). While you type, every skill that matches, best first (see search). With
  // nothing typed: the skills the session had when the list opened (installedAtOpen, by
  // folder), so a click doesn't move rows about under the pointer; then the ones
  // installed lately in any session (recentAtOpen), five at most; then every skill to
  // install, A to Z, in a project those off there, then those on there that couldn't be
  // copied; and last the ones Claude has in the session anyway: in a project, those on
  // there, and in none, your personal skills and those in the session's folder. Each group
  // but the search's comes under its heading.
  static of(library: SessionSkill[], query: string, installedAtOpen: string[], recentAtOpen: string[]): SkillListEntry[] {
    if (query.trim()) return SkillListEntries.search(library, query).map((skill) => new SkillListSkill(`found:${skill.path}`, skill));
    const inProject = SkillListWords.isInProject(library);
    const installable = library.filter((skill) => !SkillListSkill.isThereAnyway(skill));
    const uncopied = installable.filter((skill) => skill.isCopyMissing);
    const others = installable.filter((skill) => !skill.isCopyMissing);
    const thereAnyway = library.filter(SkillListSkill.isThereAnyway);
    const pick = (paths: string[], skills: SessionSkill[]) => paths.flatMap((path) => skills.filter((skill) => skill.path === path));
    return [
      ...SkillListEntries.group('In this session', pick(installedAtOpen, library)),
      ...SkillListEntries.group('Recently used', pick(recentAtOpen.filter((path) => !installedAtOpen.includes(path)), installable).slice(0, SkillListEntries.RECENT)),
      ...SkillListEntries.group(inProject ? 'Off in this project' : 'All skills', SkillListEntries.sortedByName(others)),
      ...SkillListEntries.group('Not copied to this project', SkillListEntries.sortedByName(uncopied)),
      ...SkillListEntries.group(inProject ? 'On in this project' : 'Always on', SkillListEntries.sortedByName(thereAnyway)),
    ];
  }

  // Skills A to Z, by name, then by folder.
  static sortedByName(skills: SessionSkill[]) {
    return [...skills].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  }

  // The skills that match query, best first, then A to Z; all of them, A to Z, when query
  // is empty.
  static search(skills: SessionSkill[], query: string): SessionSkill[] {
    const typed = query.trim().toLowerCase();
    if (!typed) return SkillListEntries.sortedByName(skills);
    const scored: { skill: SessionSkill; score: number }[] = [];
    for (const skill of SkillListEntries.sortedByName(skills)) {
      const value = SkillListEntries.score(skill, typed);
      if (value !== undefined) scored.push({ skill, score: value });
    }
    // A stable sort, so skills that match as well stay A to Z.
    return scored.sort((a, b) => a.score - b.score).map((each) => each.skill);
  }

  // A group of the list's rows: its heading (label), then its skills, or nothing when it
  // has none.
  private static group(label: string, skills: SessionSkill[]): SkillListEntry[] {
    if (skills.length === 0) return [];
    return [new SkillListHeading(`heading:${label}`, label), ...skills.map((skill) => new SkillListSkill(`${label}:${skill.path}`, skill))];
  }

  // How well a skill matches what was typed (query, in lower case and trimmed): lower is
  // better, and undefined is no match. Its name counts before what it's for, so typing
  // "pdf" puts pdf-extract and pdf-forms above a skill that only mentions PDFs: first a
  // name that is what was typed, then one that starts with it, then one with it at the
  // start of a part (after a -, _, : or .), then one with it anywhere; then a skill whose
  // description has every word typed. Spaces typed count as hyphens in a name, so "pdf
  // forms" finds pdf-forms.
  private static score(skill: SessionSkill, query: string) {
    const name = skill.name.toLowerCase();
    const typed = query.replace(/\s+/g, '-');
    if (name === typed) return 0;
    if (name.startsWith(typed)) return 1;
    if (['-', '_', ':', '.'].some((separator) => name.includes(separator + typed))) return 2;
    if (name.includes(typed)) return 3;
    const description = skill.description.toLowerCase();
    if (query.split(/\s+/).every((word) => description.includes(word))) return 4;
    return undefined;
  }
}
