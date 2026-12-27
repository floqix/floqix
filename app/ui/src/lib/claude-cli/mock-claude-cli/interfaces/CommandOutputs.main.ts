// What each command Claude runs in the background has printed, by the command's task ID, as a
// mock claude's script has it (see MockScript).
export interface CommandOutputs {
  [taskId: string]: string;
}
