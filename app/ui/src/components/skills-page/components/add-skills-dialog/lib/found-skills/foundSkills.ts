// The skills a search of a folder found, as the Add skills dialog lists them (see
// AddSkillsDialog). Nothing here reads the page, so its test runs it in Node, which
// doesn't know the @/ alias, so it imports by path.
import type { FoundSkill, Skill } from '../../../../../../lib/bridge.ts';
import type { Holdback } from './holdback/holdback.ts';
import { InListHoldback } from './holdback/inListHoldback.ts';
import { NoHoldback } from './holdback/noHoldback.ts';
import { SameNameHoldback } from './holdback/sameNameHoldback.ts';

// A skill a search found, as one row of the dialog: its name; its copies, the folders
// whose SKILL.md gives that name, in the search's order, so the copies made for Claude
// Code first; and what holds it back (see Holdback).
export type FoundGroup = { name: string; copies: FoundSkill[]; holdback: Holdback };

// The skills a search found, one for each name, given the skills in the list, with what
// you've picked in the dialog: which of them Add adds, and which copy of each.
export class FoundSkills {
  // The skills found, by name, each with its copies and what holds it back.
  readonly groups: FoundGroup[];
  // The folders of the skills in the list.
  private readonly listed: Set<string>;
  // The skills checked, by name.
  private readonly checked: Set<string>;
  // The copy picked for each skill whose copy you've changed, by name.
  private readonly copies: ReadonlyMap<string, string>;

  // The skills found (found), given the skills in the list (added); the ones checked
  // (picked), by name, once you've changed any, or until then undefined, when the ones
  // nothing holds back are; and the copies you've picked (copies).
  constructor(found: FoundSkill[], added: Skill[], copies: ReadonlyMap<string, string>, picked?: Set<string>) {
    this.groups = FoundSkills.groupsOf(found, added);
    this.listed = new Set(added.map((skill) => skill.path));
    this.checked = picked ?? new Set(this.groups.filter((group) => group.holdback.startsChecked()).map((group) => group.name));
    this.copies = copies;
  }

  // The folder that a skill a search found is in, within the folder searched, such as
  // .claude\skills, or '' for the folder searched itself.
  static folderOf(skill: FoundSkill) {
    const cut = Math.max(skill.relativePath.lastIndexOf('\\'), skill.relativePath.lastIndexOf('/'));
    return cut < 0 ? '' : skill.relativePath.slice(0, cut);
  }

  // Whether Add adds group: it's checked, and isn't in the list already.
  isChecked(group: FoundGroup) {
    return this.checked.has(group.name) && !group.holdback.keepsOut();
  }

  // The copy group adds: the one in the list, the one picked, or the first.
  copyOf(group: FoundGroup) {
    return (
      group.copies.find((copy) => this.listed.has(copy.path)) ??
      group.copies.find((copy) => copy.path === this.copies.get(group.name)) ??
      group.copies[0]
    );
  }

  // What Add adds: the copy of each skill checked.
  chosen() {
    return this.groups.filter((group) => this.isChecked(group)).map((group) => this.copyOf(group));
  }

  // The skills checked, by name, once the one named name is checked (on) or not.
  checkedWith(name: string, on: boolean) {
    const next = new Set(this.checked);
    if (on) next.add(name);
    else next.delete(name);
    return next;
  }

  // The skills found (found), by name, each with its copies and what holds it back, given
  // the skills in the list (added).
  private static groupsOf(found: FoundSkill[], added: Skill[]): FoundGroup[] {
    const listed = new Set(added.map((skill) => skill.path));
    const names = new Set(added.map((skill) => skill.name));
    const byName = new Map<string, FoundSkill[]>();
    for (const skill of found) byName.set(skill.name, [...(byName.get(skill.name) ?? []), skill]);
    return [...byName].map(([name, copies]) => ({
      name,
      copies,
      holdback: copies.some((copy) => listed.has(copy.path)) ? new InListHoldback() : names.has(name) ? new SameNameHoldback() : new NoHoldback(),
    }));
  }
}
