// Says how each copy in a project's .floqix folder is now (see FloqixFolder.copies).
import { FloqixFolder } from '../../../../floqix-folder/floqixFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { FloqixFolderCopiesRequestInput } from './floqixFolderCopiesRequestInput.ts';
import { FloqixFolderCopiesRequestOutput } from './floqixFolderCopiesRequestOutput.ts';

export class FloqixFolderCopiesRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'floqixFolderCopies';
  }

  handle(given: RequestInput) {
    const input = new FloqixFolderCopiesRequestInput(given);
    return new FloqixFolderCopiesRequestOutput(new FloqixFolder(input.folder).copies().then((copies) => ({ copies })));
  }
}
