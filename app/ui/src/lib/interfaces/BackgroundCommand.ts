// What claude says of a command that runs in the background, kept on the command's step
// (see claudeSteps.main.ts): its task's ID, to read its output and stop it by; when it
// went to the background and when it ended (Date.now() times); its state as claude last
// said it ('running', 'finished', 'failed' or 'stopped'), 'failed' being one that exited
// with a code other than 0; its exit code once it has exited; and the last line it printed
// that isn't blank, as the app last read it.
export interface BackgroundCommand {
  taskId?: string;
  startedAt: number;
  endedAt?: number;
  state: string;
  exitCode?: number;
  lastLine?: string;
}
