// What each command Claude runs in the background in a mock claude's turns has printed, by its
// task's ID, for the app to read as it runs (see AppOptions).
export interface CommandOutputs {
  [taskId: string]: string;
}
