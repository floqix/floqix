// Writes a copy of a skill or a plugin of yours on the host (see CopiesFolder.write).
import type { CopiesFolder } from '../../../copies-folder/copiesFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { WriteCopyRequestInput } from './writeCopyRequestInput.ts';
import { WriteCopyRequestOutput } from './writeCopyRequestOutput.ts';

export class WriteCopyRequestHandler extends RequestHandler {
  private readonly copies: CopiesFolder;

  constructor(copies: CopiesFolder) {
    super();
    this.copies = copies;
  }

  isMatch(given: RequestInput) {
    return given.method === 'writeCopy';
  }

  handle(given: RequestInput) {
    const { copy } = new WriteCopyRequestInput(given);
    return new WriteCopyRequestOutput(this.copies.write(copy).then(() => ({})));
  }
}
