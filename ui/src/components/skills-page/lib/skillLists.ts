import { useEffect, useState } from 'react';
import type { Skill } from '@/lib/bridge';

// The Skills page's two lists of skills: yours, which Add skills adds to and a skill's
// Remove takes off, kept in the app's data folder from one run to the next (see
// SkillsPage.main.ts); and the system skills, which come with the app.
export class SkillLists {
  // The lists, read from their folders as the page that calls it opens: your skills
  // (skills), in the order they were added, or undefined until they're read, and none
  // if they can't be; the system skills (system), none until they're read; and add and
  // remove, which change your list and save it.
  static useSkillLists() {
    const [skills, setSkills] = useState<Skill[] | undefined>(undefined);
    const [system, setSystem] = useState<Skill[]>([]);

    useEffect(() => {
      let current = true;
      window.skills
        .load()
        .then((list) => {
          if (current) setSkills(list);
        })
        .catch((error: unknown) => {
          console.error("Couldn't read the skills:", error);
          if (current) setSkills([]);
        });
      window.skills
        .loadSystemSkills()
        .then((list) => {
          if (current) setSystem(list);
        })
        .catch((error: unknown) => console.error("Couldn't read the system skills:", error));
      return () => {
        current = false;
      };
    }, []);

    const list = skills ?? [];

    // Adds the skills found (found) that aren't in your list yet to its end.
    function add(found: Skill[]) {
      keep([...list, ...found.filter((skill) => !list.some((each) => each.path === skill.path))]);
    }

    // Takes skill off your list, leaving its folder as it is.
    function remove(skill: Skill) {
      keep(list.filter((each) => each.path !== skill.path));
    }

    // Your list as it is now, kept on screen and saved.
    function keep(next: Skill[]) {
      setSkills(next);
      window.skills.save(next.map((skill) => skill.path)).catch((error: unknown) => console.error("Couldn't save the skills:", error));
    }

    return { skills, system, add, remove };
  }

  // The skills in list that match a search (query: the words looked for in their names,
  // what they're for and where they are), by name, then by where their folders are.
  static matching(list: Skill[], query: string) {
    const needle = query.trim().toLowerCase();
    return SkillLists.byName(list).filter((skill) => `${skill.name} ${skill.description} ${skill.place}`.toLowerCase().includes(needle));
  }

  // The skills in list by name, then by where their folders are.
  private static byName(list: Skill[]) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  }
}
