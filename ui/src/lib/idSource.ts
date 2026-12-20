import { useState } from 'react';

// Where new ids for things of one kind come from: numbers handed out one after another,
// none of them twice, such as a new tab's, project's or host's (see Sessions), or one
// that has React start something afresh, as each new search of a folder for skills does
// (see SkillsPage).
export class IdSource {
  // The number the next new one gets.
  private next: number;

  // Ids from first on, such as from the number saved for the next new one when the app
  // last closed.
  constructor(first = 1) {
    this.next = first;
  }

  // An IdSource for the component that calls it, made once for it, with ids from 1.
  static useIdSource() {
    const [ids] = useState(() => new IdSource());
    return ids;
  }

  // An id that hasn't been handed out before.
  newId() {
    const id = this.next;
    this.next += 1;
    return id;
  }

  // The id the next new one gets, without handing it out, to save, so the ids go on from
  // it when the app opens again.
  upcoming() {
    return this.next;
  }
}
