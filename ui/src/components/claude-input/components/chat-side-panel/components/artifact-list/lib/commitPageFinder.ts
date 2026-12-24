// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useRef, useSyncExternalStore } from 'react';
import type { CommitPage, CommitRequest } from '../../../../../../../lib/bridge.ts';

// Where the commits in a chat's side panel are on the web (see CommitPage), as the main
// process finds each with git: one for the panel's list, made by useCommitPageFinder,
// which the commits' lines and the open commit's view share, so what pointing at a line
// found is there by the time a click opens the commit. Each asks about its commit again
// whenever you may be about to use the answer (see refresh), and shows what was last found
// meanwhile, so a commit pushed since shows as pushed as soon as git says so.
export class CommitPageFinder {
  // How long the answer that a commit has no page yet stays fresh, in ms: a second look
  // within it, as when you point at a commit's line and then open its menu, asks git
  // nothing more.
  private static readonly FRESH_MS = 3000;

  // Asks the main process where a commit is.
  private readonly ask: (request: CommitRequest) => Promise<CommitPage>;

  // What was last found of each commit, by its hash, and when, as a Date.now() time; the
  // answer to come for each being asked about now, undefined if asking fails; and what was
  // found last, of whichever commit.
  private readonly found = new Map<string, { page: CommitPage; at: number }>();
  private readonly asking = new Map<string, Promise<CommitPage | undefined>>();
  private foundLast: CommitPage | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(ask: (request: CommitRequest) => Promise<CommitPage>) {
    this.ask = ask;
  }

  // The finder of the list that calls it, made once for it, which asks the main process
  // through ask.
  static useCommitPageFinder(ask: (request: CommitRequest) => Promise<CommitPage>) {
    const made = useRef<CommitPageFinder | null>(null);
    made.current ??= new CommitPageFinder(ask);
    return made.current;
  }

  // Where finder last found the commit whose hash is sha (see pageOf), for the component
  // that calls it, drawn again each time something new is found of the commit.
  static useCommitPage(finder: CommitPageFinder, sha: string) {
    return useSyncExternalStore(finder.subscribe, () => finder.pageOf(sha));
  }

  // The same, but until the commit is found, a guess at where it is (see likelyPageOf).
  static useLikelyCommitPage(finder: CommitPageFinder, sha: string) {
    return useSyncExternalStore(finder.subscribe, () => finder.likelyPageOf(sha));
  }

  // Where the commit whose hash is sha was last found, or undefined before the first
  // answer.
  pageOf(sha: string) {
    return this.found.get(sha)?.page;
  }

  // Where the commit whose hash is sha was last found, or before the first answer, what
  // was found last of any commit, as a chat's commits are mostly all pushed or all not. So
  // what shows it holds still from one commit to the next, rather than show for a moment
  // that nothing is known yet. Its address may be another commit's: open or copy the one
  // onceFound gives.
  likelyPageOf(sha: string) {
    return this.pageOf(sha) ?? this.foundLast;
  }

  // Where the commit whose hash is sha is, once it's known: as it was last found, or as
  // the answer on its way says; or undefined when neither is there.
  async onceFound(sha: string) {
    return this.pageOf(sha) ?? (await this.asking.get(sha));
  }

  // Asks where the commit (request) is, unless it's being asked about already or what was
  // found of it still holds. Asking that fails leaves what was found as it was, to be
  // asked again next time.
  refresh(request: CommitRequest) {
    const { sha } = request;
    if (this.asking.has(sha) || this.holds(sha)) return;
    const answer = this.ask(request)
      .then(
        (page) => this.take(sha, page),
        () => undefined,
      )
      .finally(() => this.asking.delete(sha));
    this.asking.set(sha, answer);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Whether what was found of the commit whose hash is sha still holds: for good once
  // it's pushed, as its page stays, and until then for as long as an answer stays fresh.
  private holds(sha: string) {
    const found = this.found.get(sha);
    if (!found) return false;
    return found.page.url !== undefined || Date.now() - found.at < CommitPageFinder.FRESH_MS;
  }

  // Takes in where the main process found the commit whose hash is sha (page), draws what
  // shows it again, and gives it back.
  private take(sha: string, page: CommitPage) {
    this.found.set(sha, { page, at: Date.now() });
    this.foundLast = page;
    for (const listener of this.listeners) listener();
    return page;
  }
}
