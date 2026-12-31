// Deletes copies in a project's .floqix folder, but for the plugins that a claude which still runs
// was started with (see FloqixFolder.remove).
import { FloqixFolder } from '../../../../floqix-folder/floqixFolder.ts';
import type { Processes } from '../../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { RemoveFromFloqixFolderRequestInput } from './removeFromFloqixFolderRequestInput.ts';
import { RemoveFromFloqixFolderRequestOutput } from './removeFromFloqixFolderRequestOutput.ts';

export class RemoveFromFloqixFolderRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'removeFromFloqixFolder';
  }

  handle(given: RequestInput) {
    const { folder, app, ids } = new RemoveFromFloqixFolderRequestInput(given);
    const removed = new FloqixFolder(folder, app).remove(ids, () => this.processes.pluginsInUse(folder));
    return new RemoveFromFloqixFolderRequestOutput(removed.then(() => ({})));
  }
}
