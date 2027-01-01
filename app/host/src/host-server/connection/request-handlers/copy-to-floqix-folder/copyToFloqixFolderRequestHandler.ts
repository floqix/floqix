// Writes copies in a project's .floqix folder (see FloqixFolder.write).
import { FloqixFolder } from '../../../../floqix-folder/floqixFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { CopyToFloqixFolderRequestInput } from './copyToFloqixFolderRequestInput.ts';
import { CopyToFloqixFolderRequestOutput } from './copyToFloqixFolderRequestOutput.ts';

export class CopyToFloqixFolderRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'copyToFloqixFolder';
  }

  handle(given: RequestInput) {
    const { folder, app, copies } = new CopyToFloqixFolderRequestInput(given);
    return new CopyToFloqixFolderRequestOutput(new FloqixFolder(folder, app).write(copies).then(() => ({})));
  }
}
