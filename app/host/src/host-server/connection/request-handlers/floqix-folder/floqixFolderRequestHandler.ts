// Makes a project's .floqix folder, and lists what it has copies of (see FloqixFolder.prepare).
import { FloqixFolder } from '../../../../floqix-folder/floqixFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { FloqixFolderRequestInput } from './floqixFolderRequestInput.ts';
import { FloqixFolderRequestOutput } from './floqixFolderRequestOutput.ts';

export class FloqixFolderRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'floqixFolder';
  }

  handle(given: RequestInput) {
    const { folder, app } = new FloqixFolderRequestInput(given);
    return new FloqixFolderRequestOutput(new FloqixFolder(folder, app).prepare());
  }
}
