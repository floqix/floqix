// What each command Claude runs in the background has printed, by the command's task ID, as a
// mock claude's script gives it in JSON (see MockScript).
export interface BackgroundOutputs {
  [taskId: string]: string;
}
