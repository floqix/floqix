// The claude that's installed on the host, or in its container.
import { ClaudeCli } from './claudeCli.ts';

export class RealClaudeCli extends ClaudeCli {
  protected readonly program: string;
  protected readonly programArgs: string[] = [];

  // The claude at program: the one on the PATH, unless another is given.
  constructor(program = 'claude') {
    super();
    this.program = program;
  }
}
