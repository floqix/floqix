// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// what the files that a session's Claude names hold now, on the machine Claude works on. On the
// local machine the app reads them itself, and on a host its host server does (see TextFiles).
import { TextFiles, type TextFile } from '../../../../../../../host/src/textFiles.ts';
import type { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { HostServerConnection } from '../../../../../lib/hostServerConnection.main.ts';

// What a file holds, or why that can't be said: as TextFiles gives it, or that the session's host
// server is from before it could read one (outdated).
export type SessionFile = TextFile | { unavailable: 'outdated'; text?: undefined };

export class SessionFiles {
  // How long a file is waited for, in ms, as Claude waits on you until it has been read: a host may
  // be slow to answer, as may a disk on a network.
  private static readonly MOST_MS = 2500;

  private readonly folder: string;
  private readonly host: HostConnection | undefined;

  // The files of a session that works in folder, on the host that the connection host reaches, or
  // without one on the local machine.
  constructor(folder: string, host?: HostConnection) {
    this.folder = folder;
    this.host = host;
  }

  // What file holds, as a tool call names it: by its absolute path, or by its path from the
  // session's folder. One that hasn't been read in time is taken as one that can't be.
  read(file: string): Promise<SessionFile> {
    const late = new Promise<SessionFile>((resolve) => {
      setTimeout(() => resolve({ unavailable: 'unreadable' }), SessionFiles.MOST_MS).unref();
    });
    return Promise.race([this.readNow(file), late]);
  }

  private async readNow(file: string): Promise<SessionFile> {
    if (!this.host) return TextFiles.read(file, this.folder);
    try {
      return await this.host.request('readTextFile', { file, folder: this.folder });
    } catch (error) {
      return { unavailable: HostServerConnection.lacksMethod(error) ? 'outdated' : 'unreadable' };
    }
  }
}
