// The claude that's installed on the host, or in its container.
import { ClaudeCli } from './claudeCli.ts';

export class RealClaudeCli extends ClaudeCli {
  protected readonly program: string;
  protected readonly programArgs: string[] = [];

  // The claude at program, or without it, the one on the PATH.
  constructor(program = 'claude') {
    super();
    this.program = program;
  }
}
