import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { SessionSkill } from '@/lib/bridge';

// What a read of the skills left: the skills, undefined until they're read, and whether
// reading them last failed.
type Reading = { skills: SessionSkill[] | undefined; failed: boolean };

// The skills on the Skills page, as the add menu lists them for a chat's session (see
// AddMenu and SessionSkill): read for the folder the session works in as the chat opens,
// and again whenever asked, so the list shows what the Skills page has now. One
// SkillLibrary is made by useSkillLibrary for the menu that calls it.
export class SkillLibrary {
  // What the last read left, and what to tell when that changes.
  private now: Reading = { skills: undefined, failed: false };
  private readonly listeners = new Set<() => void>();
  // The folder the session works in, which the skills are read for, and whether it's on a
  // host.
  private folder: string | undefined;
  private onHost = false;

  // The library for the menu that calls it, made once for it, which draws the menu again
  // each time a read changes what it has. It reads the skills for folder as the chat
  // opens, and again whenever folder changes. onHost says whether folder is on a host.
  static useSkillLibrary(folder: string | undefined, onHost: boolean): SkillLibrary {
    const made = useRef<SkillLibrary | null>(null);
    made.current ??= new SkillLibrary();
    const library = made.current;
    useSyncExternalStore(library.subscribe, library.reading);
    useEffect(() => library.readFor(folder, onHost), [folder, onHost]);
    return library;
  }

  // The skills, undefined until they're read.
  skills(): SessionSkill[] | undefined {
    return this.now.skills;
  }

  // Whether reading them last failed; the console says why.
  failed(): boolean {
    return this.now.failed;
  }

  // Reads the skills again, for the folder the session works in.
  readonly read = () => {
    window.skills
      .forSession(this.folder, this.onHost)
      .then((list) => {
        this.change({ skills: list, failed: false });
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the skills:", error);
        if (!this.now.failed) this.change({ ...this.now, failed: true });
      });
  };

  // Reads the skills for the session working in folder, which later reads are for too.
  private readFor(folder: string | undefined, onHost: boolean) {
    this.folder = folder;
    this.onHost = onHost;
    this.read();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly reading = () => this.now;

  private change(reading: Reading) {
    this.now = reading;
    for (const listener of this.listeners) listener();
  }
}
