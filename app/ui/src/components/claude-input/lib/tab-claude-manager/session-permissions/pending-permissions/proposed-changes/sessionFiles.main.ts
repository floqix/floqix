// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// what the files that a session's Claude names hold now, on the machine Claude works on. On the
// local machine the app reads them itself (see TextFiles), and on a host its host server does.
import { TextFiles } from '../../../../../../../../../host/src/text-files/textFiles.ts';
import type { HostClient } from '../../../../../../../lib/host-clients/host-client/hostClient.main.ts';
import type { SessionFile } from './interfaces/SessionFile.main.ts';

export class SessionFiles {
  // How long a file is waited for, in ms, as Claude waits on you until it has been read: a host may
  // be slow to answer, as may a disk on a network.
  private static readonly MOST_MS = 2500;

  private readonly folder: string;
  private readonly host?: HostClient;

  // The files of a session that works in folder, on host, or without one on the local machine.
  constructor(folder: string, host?: HostClient) {
    this.folder = folder;
    this.host = host;
  }

  // What file holds, as a tool call names it: by its absolute path, or by its path from the
  // session's folder. One that hasn't been read in time is taken as one that can't be.
  read(file: string): Promise<SessionFile> {
    const reading: Promise<SessionFile> = this.host ? this.host.readTextFile(file, this.folder) : TextFiles.read(file, this.folder);
    const late = new Promise<SessionFile>((resolve) => {
      setTimeout(() => resolve({ unavailable: 'unreadable' }), SessionFiles.MOST_MS).unref();
    });
    return Promise.race([reading, late]);
  }
}
