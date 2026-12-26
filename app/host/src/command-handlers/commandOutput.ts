// What a command came to, as every command's handler returns it: the code the program exits
// with. Each command's own output extends it.
export class CommandOutput {
  readonly exitCode: number;

  constructor(exitCode: number) {
    this.exitCode = exitCode;
  }
}
