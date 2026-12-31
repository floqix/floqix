// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the .floqix folder of one of your projects, wherever the project is. On the local
// machine, the app runs the host server's code for it itself (see FloqixFolder in
// app/host/src/floqix-folder/), and in a container or on an SSH host, it asks the host server
// there (see HostClient). FloqixFolders keeps each project's.
//
// It writes one copy at a time, in the order asked, so no two are ever writing the same one. One
// that can't be written is logged, and the rest go on.
import type { CustomizationCopies } from '../../../../../../host/src/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../../../../../../host/src/interfaces/FloqixFolderContents.ts';
import { FloqixFolder } from '../../../../../../host/src/floqix-folder/floqixFolder.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import type { Customization } from './customization/customization.main.ts';

export class ProjectFloqixFolder {
  // The project's own folder, an absolute path on the machine it's on.
  private readonly project: string;
  // The app's client of the container or the SSH host it's on, or none on the local machine.
  private readonly host?: HostClient;
  // What was asked of it last, done or not, which the next waits for.
  private last = Promise.resolve();

  constructor(project: string, host?: HostClient) {
    this.project = project;
    this.host = host;
  }

  // Whether the project is on the host that client is the app's client of.
  isOn(client: HostClient) {
    return this.host === client;
  }

  // Copies those of customizations that the folder has no copy of yet, and resolves once that's
  // done. The folder is made first when it isn't there.
  copyMissing(customizations: Customization[]) {
    return this.copyPicked((contents) => customizations.filter((customization) => !customization.isIn(contents)));
  }

  // Copies all of customizations, each in place of any copy there by its name.
  copy(customizations: Customization[]) {
    return this.copyPicked(() => customizations);
  }

  // Copies what pick picks, given what the folder has copies of, once what was asked before is
  // done.
  private copyPicked(pick: (contents: FloqixFolderContents) => Customization[]) {
    this.last = this.last.then(async () => {
      const folder = `${FloqixFolder.NAME} in ${this.project}`;
      const contents = await this.attempt(`make ${folder}`, () => this.prepare());
      if (!contents) return;
      for (const customization of pick(contents)) {
        if (!this.isReachable()) return;
        await this.attempt(`copy ${customization.name} to ${folder}`, async () => this.write(await customization.copies()));
      }
    });
    return this.last;
  }

  // What run comes to, or undefined when it fails, which is logged as what couldn't be done
  // (what). It isn't while the app can't reach the host, as what's missing there is copied once
  // the app connects to it again.
  private async attempt<T>(what: string, run: () => Promise<T>) {
    try {
      return await run();
    } catch (error) {
      if (this.isReachable()) console.error(`Couldn't ${what}: ${error instanceof Error ? error.message : String(error)}`);
      return undefined;
    }
  }

  private isReachable() {
    return this.host === undefined || this.host.status() === 'connected';
  }

  // Makes the folder, unless it's there, and gives what it has copies of, or undefined when the
  // host's host server is from before it could.
  private async prepare() {
    return this.host ? this.host.floqixFolder(this.project) : new FloqixFolder(this.project).prepare();
  }

  private async write(copies: CustomizationCopies) {
    return this.host ? this.host.copyToFloqixFolder(this.project, copies) : new FloqixFolder(this.project).write(copies);
  }
}
