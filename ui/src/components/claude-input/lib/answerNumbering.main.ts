// Runs in the main process (see the top of main.ts): the numbering of a claude run's
// answers, which gives each its ID as it comes (see Run, and ClaudeRuns.deliver in
// claudeRuns.main.ts). It needs nothing of Electron's, so the test beside it can load it.
export class AnswerNumbering {
  private readonly runId: string;
  // How many of the run's answers have their ID.
  private numbered = 0;

  constructor(runId: string) {
    this.runId = runId;
  }

  // The ID of the run's next answer: the run's ID and how many answers came before it, as
  // "<run ID>:0" for the first.
  newId() {
    const id = `${this.runId}:${this.numbered}`;
    this.numbered += 1;
    return id;
  }
}
