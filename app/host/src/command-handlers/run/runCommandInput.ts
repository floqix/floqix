// host-server run <program> <args>: the program to run, and its arguments.
import { CommandInput } from '../commandInput.ts';

export class RunCommandInput extends CommandInput {
  readonly program: string;
  readonly programArgs: string[];

  constructor(given: CommandInput) {
    super(given.command, given.args);
    this.program = given.args[0];
    this.programArgs = given.args.slice(1);
  }
}
