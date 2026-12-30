import { useEffect, useRef } from 'react';
import type { SessionPlace, SessionSkill } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';

// What a read of the skills left: the skills, undefined until they're read, and whether
// reading them last failed.
type Reading = { skills?: SessionSkill[]; failed: boolean };

// The skills on the Skills page, as the add menu lists them for a chat's session (see
// AddMenu and SessionSkill): read for where the session works as the chat opens, each time
// it shows again, and whenever asked, so the list shows what the Skills page has now, and
// what's on in the session's project. One SkillLibrary is made by useSkillLibrary for the
// menu that calls it.
export class SkillLibrary {
  // What the last read left, and what has the menu drawn again when that changes.
  private now: Reading = { failed: false };
  private readonly changes = new ChangeNotifier();
  // Where the session works, which the skills are read for.
  private place: SessionPlace = {};

  // The library for the menu that calls it, made once for it, which draws the menu again
  // each time a read changes what it has. It reads the skills for a session that works at
  // place as the chat opens, and again whenever that changes.
  static useSkillLibrary({ projectId, folder, hostId }: SessionPlace): SkillLibrary {
    const made = useRef<SkillLibrary>(null);
    made.current ??= new SkillLibrary();
    const library = made.current;
    ChangeNotifier.useChanges(library.changes);
    useEffect(() => library.readFor({ projectId, folder, hostId }), [projectId, folder, hostId]);
    return library;
  }

  // The skills, undefined until they're read.
  skills() {
    return this.now.skills;
  }

  // Whether reading them last failed; the console says why.
  failed(): boolean {
    return this.now.failed;
  }

  // Reads the skills again, for where the session works.
  readonly read = () => {
    window.skills
      .forSession(this.place)
      .then((list) => {
        this.change({ skills: list, failed: false });
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        if (!this.now.failed) this.change({ ...this.now, failed: true });
      });
  };

  // Reads the skills for the session working at place, which later reads are for too.
  private readFor(place: SessionPlace) {
    this.place = place;
    this.read();
  }

  private change(reading: Reading) {
    this.now = reading;
    this.changes.notify();
  }
}
