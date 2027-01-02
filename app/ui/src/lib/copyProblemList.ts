import { useEffect, useRef } from 'react';
import type { CopyProblems } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { IdSource } from '@/lib/idSource';

// Why each of your skills and plugins that can't be copied to a container or an SSH host can't be, for
// the Skills page and a project's page to say so (see CopyProblemWords). The app finds out as the page
// opens, and again whenever the page asks (readAgain), as you may have changed one in another program. It
// takes a moment, as Claude Code has to say which plugins you have. One CopyProblemList keeps them for a
// page, made for it by useCopyProblemList.
export class CopyProblemList {
  private problems: CopyProblems = {};
  private readonly changes = new ChangeNotifier();
  // Numbers each read, so that only the latest one's answer is taken.
  private readonly reads = new IdSource();
  private latest = 0;
  // Whether the page is open: an answer that comes once it has closed is passed over.
  private open = false;

  // The list of the page that calls it, made once for it, read as it opens, which draws the page again
  // each time it changes.
  static useCopyProblemList() {
    const made = useRef<CopyProblemList>(null);
    made.current ??= new CopyProblemList();
    const list = made.current;
    ChangeNotifier.useChanges(list.changes);
    useEffect(() => list.read(), [list]);
    return list;
  }

  // Why what has the ID id (see AddedIds) can't be copied, or undefined when it can be, and until that's
  // known.
  of(id?: string) {
    return id === undefined ? undefined : this.problems[id];
  }

  // Reads them again, keeping those read last on screen until it's done. It's the same function each time
  // the page is drawn, so an effect can depend on it.
  readonly readAgain = () => {
    const read = this.reads.newId();
    this.latest = read;
    window.skills
      .copyProblems()
      .then((problems) => {
        if (!this.open || read !== this.latest) return;
        this.problems = problems;
        this.changes.notify();
      })
      .catch((error: unknown) => console.error("Couldn't find out what can't be copied to your hosts:", error));
  };

  // Reads them as the page opens. The function this gives says that it has closed.
  private read() {
    this.open = true;
    this.readAgain();
    return () => {
      this.open = false;
    };
  }
}
