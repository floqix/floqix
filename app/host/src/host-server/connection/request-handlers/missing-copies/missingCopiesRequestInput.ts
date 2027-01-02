// The copies to look for.
import type { CopyVersion } from '../../../../protocol/interfaces/CopyVersion.ts';
import { RequestInput } from '../requestInput.ts';

export class MissingCopiesRequestInput extends RequestInput {
  readonly copies: CopyVersion[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.copies = given.params.each('copies').map((copy) => copy.copyVersion());
  }
}
