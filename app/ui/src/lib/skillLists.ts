import { useEffect, useRef } from 'react';
import type { Skill } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { IdSource } from '@/lib/idSource';

// Your skills, in the order they were added, or undefined until they're read; and the
// system skills, none until they're read.
type Lists = { yours?: Skill[]; system: Skill[] };

// The lists of skills that the Skills page and a project's page show: yours, which only Add
// skills adds to and a skill's Remove takes off, kept in the app's data folder from one run to
// the next (see SkillsPage.main.ts); and the system skills, which come with the app. Each is
// read from its folder as the page opens, and again whenever the page asks (readAgain), as you
// may have changed one in another program. One SkillLists keeps them for a page, made for it
// by useSkillLists.
export class SkillLists {
  private lists: Lists = { system: [] };
  private readonly changes = new ChangeNotifier();
  // Numbers each read of your list, and each change to it, so that a read that one of them has
  // overtaken is passed over.
  private readonly versions = new IdSource();
  private latest = 0;
  // Whether the page is open: an answer that comes once it has closed is passed over.
  private open = false;

  // The lists of the page that calls it, made once for it, read from their folders as
  // it opens, which draws the page again each time one changes.
  static useSkillLists() {
    const made = useRef<SkillLists>(null);
    made.current ??= new SkillLists();
    const lists = made.current;
    ChangeNotifier.useChanges(lists.changes);
    useEffect(() => lists.read(), [lists]);
    return lists;
  }

  // The skills that match a search (query: the words looked for in their names, what
  // they're for and where they are), in list, by name, then by where their folders are.
  static matching(list: Skill[], query: string) {
    const needle = query.trim().toLowerCase();
    return SkillLists.byName(list).filter((skill) => `${skill.name} ${skill.description} ${skill.place}`.toLowerCase().includes(needle));
  }

  // Your skills, in the order they were added, or undefined until they're read, and none
  // if they can't be.
  skills() {
    return this.lists.yours;
  }

  // The system skills, none until they're read.
  system() {
    return this.lists.system;
  }

  // Adds the skills found (found) that aren't in your list yet to its end.
  add(found: Skill[]) {
    const list = this.lists.yours ?? [];
    this.keep([...list, ...found.filter((skill) => !list.some((each) => each.path === skill.path))]);
  }

  // Takes skill off your list, leaving its folder as it is.
  remove(skill: Skill) {
    this.keep((this.lists.yours ?? []).filter((each) => each.path !== skill.path));
  }

  // Reads both lists again, keeping what was read last on screen until it's done. It's the same
  // function each time the page is drawn, so an effect can depend on it.
  readonly readAgain = () => {
    const version = this.versions.newId();
    this.latest = version;
    window.skills
      .load()
      .then((yours) => {
        if (this.open && version === this.latest) this.change({ yours });
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        if (this.open && !this.lists.yours) this.change({ yours: [] });
      });
    window.skills
      .loadSystemSkills()
      .then((system) => {
        if (this.open) this.change({ system });
      })
      .catch((error: unknown) => console.error("Couldn't read the system skills:", error));
  };

  // Your list as it is now, kept on screen and saved.
  private keep(next: Skill[]) {
    this.latest = this.versions.newId();
    this.change({ yours: next });
    window.skills.save(next.map((skill) => skill.path)).catch((error: unknown) => console.error("Couldn't save the skills:", error));
  }

  // Reads both lists as the page opens. The function this gives says that it has closed.
  private read() {
    this.open = true;
    this.readAgain();
    return () => {
      this.open = false;
    };
  }

  // The skills in list by name, then by where their folders are.
  private static byName(list: Skill[]) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  }

  private change(what: Partial<Lists>) {
    this.lists = { ...this.lists, ...what };
    this.changes.notify();
  }
}
