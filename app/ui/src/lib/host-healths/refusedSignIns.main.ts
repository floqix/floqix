// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the hosts where Claude's sign-in was refused, and hasn't worked since, by their IDs,
// the local machine's 0. Each is unhealthy for it (see HostHealthMonitor), and Claude counts as
// signed out there (see ClaudeSignIn). They're kept in a file in the app's data folder, as such
// a host can't find it out by itself: an app that opened without them would take it for a
// healthy one until a chat there fails again.
import path from 'node:path';
import { JsonFile } from '../jsonFile.main.ts';

export class RefusedSignIns {
  // The file they're kept in, in the app's data folder.
  private static readonly FILE = 'refused-sign-ins.json';

  private readonly file: string;
  private readonly hostIds: Set<number>;

  // Those in the app's data folder (folder), as they were last kept.
  constructor(folder: string) {
    this.file = path.join(folder, RefusedSignIns.FILE);
    const saved = JsonFile.read(this.file);
    // The app wrote the file itself, whole (see JsonFile.write).
    this.hostIds = new Set(Array.isArray(saved) ? (saved as number[]) : []);
  }

  // Whether Claude's sign-in was refused on the host whose ID is id.
  has(id: number) {
    return this.hostIds.has(id);
  }

  // Claude's sign-in was just refused on the host whose ID is id.
  add(id: number) {
    if (this.has(id)) return;
    this.hostIds.add(id);
    this.write();
  }

  // Claude's sign-in works on the host whose ID is id, or the app no longer has that host.
  remove(id: number) {
    if (this.hostIds.delete(id)) this.write();
  }

  // Keeps them in the file. When it can't, as when the disk is full, they hold only until the
  // app quits.
  private write() {
    try {
      JsonFile.write(this.file, [...this.hostIds]);
    } catch (error) {
      console.error(`Couldn't keep where Claude's sign-in was refused: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
