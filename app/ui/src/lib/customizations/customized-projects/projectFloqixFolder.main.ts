// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the .floqix folder of one of your projects, wherever the project is, where versions 1.11.0
// and 1.12.0 of the app wrote copies of your skills, plugins and MCP servers. Floqix writes nothing in
// a project's folder any more, so all there's left to do is to take those out again (clear). On the
// local machine, the app runs the host server's code for that itself (see FloqixFolder in
// app/host/src/floqix-folder/), and in a container or on an SSH host, it asks the host server there
// (see HostClient).
import { FloqixFolder } from '../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';

export class ProjectFloqixFolder {
  private readonly project: string;
  private readonly app: string;
  private readonly host?: HostClient;

  // The one in the folder project, an absolute path, on the host that host is the app's client of, or on
  // the local machine. app is the ID of this copy of the app, as only the copies that it wrote are its
  // own to take out (see AppInstance.id).
  constructor(project: string, app: string, host?: HostClient) {
    this.project = project;
    this.app = app;
    this.host = host;
  }

  // Takes the app's copies out of it, and the folder itself once there's nothing else in it, and resolves
  // once that's done. What can't be taken out is logged, and stays until the next time, and so does what
  // was changed there (see FloqixFolder.clear). A host server from before it could do this does nothing,
  // until it's updated.
  async clear() {
    try {
      if (!this.host) await new FloqixFolder(this.project, this.app).clear();
      else if (this.host.keepsCopies()) await this.host.clearFloqixFolder(this.project, this.app);
    } catch (error) {
      console.error(`Couldn't clear ${FloqixFolder.NAME} in ${this.project}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
