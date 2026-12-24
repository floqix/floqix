// A line of what a step of a Linux host's setup ran there and what came of it (see
// LinuxSetupStep), as the step's output shows it: a command it ran, what that printed, an
// error, or the app's own words about what it did, such as trying again.
export interface LinuxSetupOutputLine {
  kind: 'command' | 'output' | 'error' | 'note';
  text: string;
}
