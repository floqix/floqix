import { UnsaidByHostServer } from './unsaidByHostServer.ts';

// The host server says only which of its health checks fail, not what each found.
export class ResultsUnsaid extends UnsaidByHostServer {
  sentence() {
    return 'says only which checks fail.';
  }

  updateWords() {
    return 'to see what each of them finds.';
  }
}
