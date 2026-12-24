// A line of what a setup step ran on the host and what came of it, as the step's output
// shows it: a command it ran, what that printed, an error, or the app's own words about
// what it did, such as checking a download.
export interface SetupOutputLine {
  kind: 'command' | 'output' | 'error' | 'note';
  text: string;
}
