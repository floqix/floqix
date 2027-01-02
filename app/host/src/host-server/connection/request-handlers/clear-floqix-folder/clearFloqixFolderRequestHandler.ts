// Takes what an app up to version 1.12.0 copied to a project's .floqix folder out of it, unless a claude
// that was started with some of it still runs (see FloqixFolder.clear).
import { FloqixFolder } from '../../../../floqix-folder/floqixFolder.ts';
import type { Processes } from '../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { ClearFloqixFolderRequestInput } from './clearFloqixFolderRequestInput.ts';
import { ClearFloqixFolderRequestOutput } from './clearFloqixFolderRequestOutput.ts';

export class ClearFloqixFolderRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'clearFloqixFolder';
  }

  handle(given: RequestInput) {
    const { folder, app } = new ClearFloqixFolderRequestInput(given);
    const cleared = new FloqixFolder(folder, app).clear(() => this.processes.usesCopiesIn(folder));
    return new ClearFloqixFolderRequestOutput(cleared.then(() => ({})));
  }
}
