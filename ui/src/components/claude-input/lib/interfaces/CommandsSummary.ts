// How many of a chat's commands in the background are running, and their state as a
// whole (see BackgroundCommands.summary): 'running' while one runs, or else 'failed' when
// one failed, or else 'idle'.
export interface CommandsSummary {
  running: number;
  state: 'running' | 'failed' | 'idle';
}
