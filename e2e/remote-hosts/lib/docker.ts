import { Programs } from './programs.ts';
import { ThrowawayMachine } from './throwawayMachine.ts';

// The runner's own Docker, whose containers are the tests' hosts. Whatever the tests do in
// it goes through here, so it only ever happens on a machine that's thrown away after.
export class Docker {
  // Runs docker with args, and resolves with what it printed, or fails with it.
  static check(...args: string[]) {
    ThrowawayMachine.check();
    return Programs.check('docker', args);
  }

  // Runs docker with args, and resolves with how it ended, whatever its exit code.
  static run(...args: string[]) {
    ThrowawayMachine.check();
    return Programs.run('docker', args);
  }
}
