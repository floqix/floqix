import type { Docker } from '../../../../../lib/docker/docker.main.ts';
import type { ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';

// What a setup asks of the local machine's Docker (Docker), or of a mock of it (MockDocker,
// and ScriptedDocker in the tests): to find the container, download its image (pull), create
// it, remove it, start it, and connect the app to it, as Docker does each.
export interface SetupDocker {
  find: Docker['find'];
  pull: Docker['pull'];
  create: Docker['create'];
  remove: Docker['remove'];
  start: Docker['start'];
  connect(): Promise<ConnectCommand>;
}
