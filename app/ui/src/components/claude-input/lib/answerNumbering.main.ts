// Runs in the main process (see the top of main.ts): the numbering of a claude run's
// answers, which gives each its ID as it comes (see Run, and ClaudeRuns.deliver in
// claudeRuns.main.ts). It needs nothing of Electron's, so the test beside it can load it.
export class AnswerNumbering {
  private readonly runId: string;
  // How many of the run's answers have their ID.
  private numbered: number;

  // The numbering of the answers of the run with the ID runId, the first numbered of which
  // have their ID already, as in a run the app takes up when it opens again.
  constructor(runId: string, numbered = 0) {
    this.runId = runId;
    this.numbered = numbered;
  }

  // How many of the run's answers have their ID.
  count() {
    return this.numbered;
  }

  // The ID of the run's next answer: the run's ID and how many answers came before it, as
  // "<run ID>:0" for the first.
  newId() {
    const id = `${this.runId}:${this.numbered}`;
    this.numbered += 1;
    return id;
  }
}
