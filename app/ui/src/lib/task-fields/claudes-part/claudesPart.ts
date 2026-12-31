import type { TaskAuthor } from '../../bridge.ts';

// Claude's part in what a task says, when it isn't in your words alone (see
// TaskFields.claudesPart): it created the task (CreatedByClaude), or changed what one of
// yours says (ChangedByClaude), in the session given as its author. Node runs it too, for
// the main process and the tests, and finds our files by their paths, with .ts.
export abstract class ClaudesPart {
  // What Claude did, as the task's page and the message that has Claude start on it say
  // it, such as created.
  abstract readonly did: string;
  // The session Claude did it in.
  readonly author: TaskAuthor;

  constructor(author: TaskAuthor) {
    this.author = author;
  }
}
