// Says which copies of your skills and plugins the host doesn't have (see CopiesFolder.missing).
import type { CopiesFolder } from '../../../copies-folder/copiesFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { MissingCopiesRequestInput } from './missingCopiesRequestInput.ts';
import { MissingCopiesRequestOutput } from './missingCopiesRequestOutput.ts';

export class MissingCopiesRequestHandler extends RequestHandler {
  private readonly copies: CopiesFolder;

  constructor(copies: CopiesFolder) {
    super();
    this.copies = copies;
  }

  isMatch(given: RequestInput) {
    return given.method === 'missingCopies';
  }

  handle(given: RequestInput) {
    const { copies } = new MissingCopiesRequestInput(given);
    return new MissingCopiesRequestOutput(this.copies.missing(copies).then((missing) => ({ missing })));
  }
}
