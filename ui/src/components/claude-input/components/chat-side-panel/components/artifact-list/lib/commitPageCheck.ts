import { useRef, useSyncExternalStore } from 'react';
import type { CommitPage, CommitRequest } from '@/lib/bridge';

// Where a commit in the chat's side panel is on the web (see CommitPage), as the main
// process last found it with git: one for each commit's line, and for the commit a
// commit's own view shows, made by useCommitPageCheck, which draws the line or the view's
// menu again each time something new is found. Each asks again whenever its menu may open
// (see refresh), and shows what was last found meanwhile, so a commit pushed since shows
// as pushed as soon as git says so.
export class CommitPageCheck {
  // How long what was found stays fresh, in ms: a second look within it, as when you
  // point at a commit's line and then open its menu, asks git nothing more.
  private static readonly FRESH_MS = 3000;

  // What was last found, or undefined before the first answer; when, as a Date.now() time;
  // and whether the main process is being asked now.
  private found: CommitPage | undefined;
  private foundAt = 0;
  private asking = false;
  private readonly listeners = new Set<() => void>();

  // The check of the commit's line that calls it, made once for it, which draws the line
  // again each time something new is found.
  static useCommitPageCheck() {
    const made = useRef<CommitPageCheck | null>(null);
    made.current ??= new CommitPageCheck();
    const check = made.current;
    useSyncExternalStore(check.subscribe, check.page);
    return check;
  }

  // Where the commit was last found, or undefined before the first answer.
  readonly page = () => this.found;

  // Asks the main process where the commit (request) is, unless it's being asked already
  // or what was found is still fresh. A request that fails leaves what was found as it
  // was, to be asked again next time.
  refresh(request: CommitRequest) {
    if (this.asking || Date.now() - this.foundAt < CommitPageCheck.FRESH_MS) return;
    this.asking = true;
    window.artifacts.commitPage(request).then(
      (page) => this.take(page),
      () => {
        this.asking = false;
      },
    );
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Takes in what the main process found (page), and draws the line again.
  private take(page: CommitPage) {
    this.asking = false;
    this.foundAt = Date.now();
    this.found = page;
    for (const listener of this.listeners) listener();
  }
}
