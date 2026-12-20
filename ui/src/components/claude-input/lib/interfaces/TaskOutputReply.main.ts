// claude's answer to get_task_output, a request for the end of what a command in the
// background has printed (see TabClaude.taskOutput), with the fields the app reads: at
// most its last 8 KiB (output), how many bytes it has printed in all (total_bytes), and
// whether output is only the end of it (truncated). Each is checked before use.
export interface TaskOutputReply {
  output?: unknown;
  total_bytes?: unknown;
  truncated?: unknown;
}
