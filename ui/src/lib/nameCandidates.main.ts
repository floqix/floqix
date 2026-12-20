// Runs in the main process (see the top of main.ts): the names to try, one after another,
// for something new that needs a name nothing beside it has yet, such as the copy of a
// file attached to a message (see Attachments.stage), the link to a skill installed in a
// chat's session (see SessionSkills.sync) and a fork's worktree (see Worktrees.make). The
// caller takes the first that's free. It needs nothing of Electron's, so the test beside
// it can load it.
export class NameCandidates {
  // The name with the number n on it, such as `pdf-${n}`.
  private readonly numbered: (n: number) => string;
  private readonly first: string;
  // The number on the next name to try, which is 1 for the first.
  private number = 1;

  // The names to try are first, then the ones numbered from 2 on, as "notes.txt", then
  // "notes (2).txt", "notes (3).txt" and so on. Without first, the first is the one
  // numbered 1, such as "fork-1".
  constructor(numbered: (n: number) => string, first = numbered(1)) {
    this.numbered = numbered;
    this.first = first;
  }

  // The next name to try.
  next() {
    const name = this.number === 1 ? this.first : this.numbered(this.number);
    this.number += 1;
    return name;
  }
}
