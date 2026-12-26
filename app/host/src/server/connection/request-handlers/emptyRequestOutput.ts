// The output of a request that's only done, with nothing to answer.
import { RequestOutput } from './requestOutput.ts';

export class EmptyRequestOutput extends RequestOutput {
  readonly result = {};
}
