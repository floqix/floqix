// Why there's no page on the web for a commit Claude made (see unavailable in CommitPage):
// as the main process sends it (text), and in the few words that go with what would open
// the page, disabled: in the menu of the commit's line, and in the row of actions in its
// own view (note). Each reason is a class of its own (see CommitPageProblems).
export abstract class CommitPageProblem {
  abstract readonly text: string;
  abstract readonly note: string;
}
