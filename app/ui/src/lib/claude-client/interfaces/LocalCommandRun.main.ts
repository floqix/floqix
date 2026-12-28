// One of claude's own commands that a message ran, such as /effort max, as claude names it
// in the message that says what the command printed (see StreamMessage): the command
// (command), such as 'effort', and what followed its name (args), such as 'max'.
export interface LocalCommandRun {
  command?: string;
  args?: string;
}
