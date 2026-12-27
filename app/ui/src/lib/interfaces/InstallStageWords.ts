// The line of a stage of installing Claude Code before it starts (pending), while it runs
// (running) and once it's done (done), and the command it runs, where it runs one of its own
// (see InstallSteps).
export interface InstallStageWords {
  pending: string;
  running: string;
  done: string;
  command?: string;
}
