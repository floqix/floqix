// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how the saved sessions are read (see SessionStore in sessionStore.main.ts) where
// they were saved before a tab, a task, the task you're writing and what you've let a
// project's sessions read left out the project for none: they had null for it then
// (projectId, readerId), which is read as left out, as it's written now.
export class NoProjectNulls {
  // What JSON.parse makes of each value it reads (value, under key): none, which leaves it
  // out, for a project's ID that's null, and the value itself for anything else.
  static readonly reviver = (key: string, value: unknown) => ((key === 'projectId' || key === 'readerId') && value === null ? undefined : value);
}
