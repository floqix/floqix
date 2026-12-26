import { useRef, useSyncExternalStore } from 'react';
import type { CommitMessageResult, CommitRequest } from '@/lib/bridge';

// The whole messages of the commits a commit's own view in the chat's side panel shows,
// as the main process reads them with git (see CommitMessageResult): one for each view,
// made by useCommitMessageReader, which draws the view again as each comes. A commit's
// message never changes, so each is read once, the first time the view shows its commit.
export class CommitMessageReader {
  // What was read of each commit, by its hash, and the answer to come for each being read
  // now, undefined if reading it fails.
  private readonly results = new Map<string, CommitMessageResult>();
  private readonly reading = new Map<string, Promise<CommitMessageResult | undefined>>();
  // How many have been read, which changes as each comes, for React to see.
  private readCount = 0;
  private readonly listeners = new Set<() => void>();

  // The reader of the view that calls it, made once for it, which draws the view again as
  // each message comes.
  static useCommitMessageReader() {
    const made = useRef<CommitMessageReader | null>(null);
    made.current ??= new CommitMessageReader();
    const reader = made.current;
    useSyncExternalStore(reader.subscribe, reader.count);
    return reader;
  }

  // What was read of the commit whose hash is sha, or undefined until git has answered.
  resultOf(sha: string) {
    return this.results.get(sha);
  }

  // What was read of the commit whose hash is sha, once git has answered, or undefined
  // when it isn't being read, or reading it failed.
  async onceRead(sha: string) {
    return this.results.get(sha) ?? (await this.reading.get(sha));
  }

  // Asks the main process for the whole message of the commit (request), unless it's read
  // or being read already. One that fails is asked for again the next time.
  read(request: CommitRequest) {
    const { sha } = request;
    if (this.results.has(sha) || this.reading.has(sha)) return;
    const answer = window.artifacts
      .commitMessage(request)
      .then(
        (result) => this.take(sha, result),
        () => undefined,
      )
      .finally(() => this.reading.delete(sha));
    this.reading.set(sha, answer);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly count = () => this.readCount;

  // Takes in what the main process read of the commit whose hash is sha (result), draws
  // the view again, and gives it back.
  private take(sha: string, result: CommitMessageResult) {
    this.results.set(sha, result);
    this.readCount += 1;
    for (const listener of this.listeners) listener();
    return result;
  }
}
