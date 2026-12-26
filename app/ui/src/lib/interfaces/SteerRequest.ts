// A message steered into the run with the ID runId while claude works on it, with the
// page's ID for the message (messageId) and the paths of the files attached to it.
export interface SteerRequest {
  runId: string;
  messageId: string;
  prompt: string;
  files: string[];
}
