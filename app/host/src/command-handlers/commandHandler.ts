// The base class of what carries out one of host-server's commands (see CommandHandlers).
import type { CommandInput } from './commandInput.ts';
import type { CommandOutput } from './commandOutput.ts';

export abstract class CommandHandler {
  // Whether given is this command, with the arguments it takes.
  abstract isMatch(given: CommandInput): boolean;

  // Carries out the command, once isMatch has said that given is it.
  abstract handle(given: CommandInput): Promise<CommandOutput>;
}
