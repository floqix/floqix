import { HostTarget } from './hostTarget.ts';

// No host to reach, as the line doesn't say how to reach one, for what's wrong with it
// (problem), in words for you (see HostTarget).
export class NoTarget extends HostTarget {
  readonly addresses: { host: string; port: number }[] = [];
  readonly problem: string;

  constructor(problem: string) {
    super();
    this.problem = problem;
  }
}
