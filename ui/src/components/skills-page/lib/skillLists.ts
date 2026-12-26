import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { Project, Skill } from '@/lib/bridge';

// Your skills, in the order they were added, or undefined until they're read; the skills
// in your projects' .claude/skills; and the system skills; none of either until they're
// read.
type Lists = { yours: Skill[] | undefined; projects: Skill[]; system: Skill[] };

// The Skills page's lists of skills: yours, which Add skills adds to and a skill's Remove
// takes off, kept in the app's data folder from one run to the next (see
// SkillsPage.main.ts); those in each project's own .claude/skills, read where the project
// is (see ProjectSkillsReader); and the system skills, which come with the app. One SkillLists
// keeps them for the page, made for it by useSkillLists.
export class SkillLists {
  private lists: Lists = { yours: undefined, projects: [], system: [] };
  private readonly listeners = new Set<() => void>();

  // The lists of the page that calls it, made once for it, read from their folders as
  // it opens, which draws the page again each time one changes. The projects' skills are
  // read for projects, the app's projects, and again whenever one is added, removed or
  // moved.
  static useSkillLists(projects: Project[]) {
    const made = useRef<SkillLists | null>(null);
    made.current ??= new SkillLists();
    const lists = made.current;
    useSyncExternalStore(lists.subscribe, lists.snapshot);
    useEffect(() => lists.read(), [lists]);
    const where = JSON.stringify(projects.map(({ id, name, path, hostId }) => [id, name, path, hostId]));
    // where stands for projects, so a new array of the same projects
    // reads nothing again.
    useEffect(() => lists.readProjects(projects), [lists, where]);
    return lists;
  }

  // What tells skill from the others on the page: its folder, and for a project skill its
  // project too, as two projects on different hosts can have skills in the same folder.
  static keyOf(skill: Skill) {
    return skill.projectId === undefined ? skill.path : `${skill.projectId}:${skill.path}`;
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

  // The skills in your projects' .claude/skills, but those you've added yourself too,
  // which are yours, none until they're read.
  projectSkills() {
    const yours = new Set((this.lists.yours ?? []).map((skill) => skill.path));
    return this.lists.projects.filter((skill) => !yours.has(skill.path));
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

  // Your list as it is now, kept on screen and saved.
  private keep(next: Skill[]) {
    this.change({ yours: next });
    window.skills.save(next.map((skill) => skill.path)).catch((error: unknown) => console.error("Couldn't save the skills:", error));
  }

  // Reads both lists from the main process, until the function this gives is called,
  // after which an answer that comes is passed over.
  private read() {
    let reading = true;
    window.skills
      .load()
      .then((list) => {
        if (reading) this.change({ yours: list });
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        if (reading) this.change({ yours: [] });
      });
    window.skills
      .loadSystemSkills()
      .then((list) => {
        if (reading) this.change({ system: list });
      })
      .catch((error: unknown) => console.error("Couldn't read the system skills:", error));
    return () => {
      reading = false;
    };
  }

  // Reads the skills in the .claude/skills of each of projects, until the function this
  // gives is called, after which an answer that comes is passed over.
  private readProjects(projects: Project[]) {
    let reading = true;
    window.skills
      .loadProjectSkills(projects)
      .then((list) => {
        if (reading) this.change({ projects: list });
      })
      .catch((error: unknown) => console.error("Couldn't read the projects' skills:", error));
    return () => {
      reading = false;
    };
  }

  // The skills in list by name, then by where their folders are.
  private static byName(list: Skill[]) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.lists;

  private change(what: Partial<Lists>) {
    this.lists = { ...this.lists, ...what };
    for (const listener of this.listeners) listener();
  }
}
