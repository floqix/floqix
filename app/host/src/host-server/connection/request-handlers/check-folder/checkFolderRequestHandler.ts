// Says what's at the folder a new project is to work in (see ProjectFolder.find).
import { ProjectFolder } from '../../../../project-folder/projectFolder.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { CheckFolderRequestInput } from './checkFolderRequestInput.ts';
import { CheckFolderRequestOutput } from './checkFolderRequestOutput.ts';

export class CheckFolderRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'checkFolder';
  }

  handle(given: RequestInput) {
    const input = new CheckFolderRequestInput(given);
    return new CheckFolderRequestOutput(ProjectFolder.find(input.folder).then((found) => ({ found })));
  }
}
