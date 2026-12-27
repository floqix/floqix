// What each command Claude runs in the background has printed, by its task's ID, for the
// mock claude to give the app as it runs (see AppOptions).
export interface CommandOutputs {
  [taskId: string]: string;
}
