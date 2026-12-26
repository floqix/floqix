import { useState } from 'react';

// Where new IDs for things of one kind come from: numbers handed out one after another,
// none of them twice, such as a new tab's, project's or host's (see Sessions), or one
// that has React start something afresh, as each new search of a folder for skills does
// (see SkillsPage).
export class IdSource {
  // The ID the next new one gets.
  private next: number;

  // IDs from first on, such as from the one saved for the next new thing when the app
  // last closed.
  constructor(first = 1) {
    this.next = first;
  }

  // An IdSource for the component that calls it, made once for it, with IDs from 1.
  static useIdSource() {
    const [ids] = useState(() => new IdSource());
    return ids;
  }

  // An ID that hasn't been handed out before: the next one, or for a thing that has been
  // given an ID elsewhere (given), that one, unless it has been handed out here since.
  newId(given = this.next) {
    const id = Math.max(given, this.next);
    this.next = id + 1;
    return id;
  }

  // The ID the next new one gets, without handing it out, to save, so the IDs go on from
  // it when the app opens again.
  upcoming() {
    return this.next;
  }
}
