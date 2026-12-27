// How a stage of installing Claude Code on a host reads as a step (see InstallSteps): its
// line before it starts (pending), while it runs (running) and once it's done (done), and
// the command it runs, where it runs one of its own.
export interface InstallStageWords {
  pending: string;
  running: string;
  done: string;
  command?: string;
}
