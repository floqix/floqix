// What the host-server command was run with, as every command's handler gets it: the
// command's name and the arguments after it. Each command's own input extends it with that
// command's parameters, read from these.
export class CommandInput {
  readonly command: string;
  readonly args: string[];

  constructor(command: string, args: string[]) {
    this.command = command;
    this.args = args;
  }

  // The input of a program run with args. With none, it's to serve.
  static of([command = 'serve', ...args]: string[]) {
    return new CommandInput(command, args);
  }
}
