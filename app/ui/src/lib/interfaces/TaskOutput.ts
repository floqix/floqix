// The end of what a command in the background has printed, as claude reads it for the
// app, which costs no tokens: at most its last 8 KiB (output), as it printed it, colour
// codes and all; how many bytes it has printed in all (totalBytes); and whether output is
// only the end of it (truncated). Or, with none of those, why it couldn't be read (error),
// such as when the claude that ran it has ended.
export interface TaskOutput {
  output?: string;
  totalBytes?: number;
  truncated?: boolean;
  error?: string;
}
