import { UnsaidByHostServer } from './unsaidByHostServer.ts';

// The host server is from before health checks, so it says nothing of them.
export class ChecksUnsaid extends UnsaidByHostServer {
  sentence() {
    return 'is from before health checks.';
  }

  updateWords() {
    return 'to have it check the rest.';
  }
}
