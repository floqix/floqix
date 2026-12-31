// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the names the app gives the processes it runs on a host, which the host server
// knows them by (see Protocol.PROCESS_NAME in app/host/src/protocol/protocol.ts). Each starts
// with this copy of the app's own mark, which it keeps in its data folder, so when it connects
// to a host, it can tell its own processes there from those of the apps on other machines that
// use the host too, and end any of its own that nothing runs any more (see HostConnection).
import crypto from 'node:crypto';
import path from 'node:path';
import { JsonFile } from '../../jsonFile.main.ts';

export class HostProcessNames {
  // The file the mark is kept in, in the app's data folder.
  private static readonly FILE = 'host-processes.json';

  // A mark: eight hexadecimal digits, made at random.
  private static readonly MARK = /^[0-9a-f]{8}$/;

  // What every name starts with.
  private readonly start: string;

  // The names of the copy of the app whose mark is mark.
  constructor(mark: string) {
    this.start = `floqix-${mark}-`;
  }

  // The names of the copy of the app whose data folder is folder, with the mark kept there,
  // which is made the first time.
  static inFolder(folder: string) {
    const file = path.join(folder, HostProcessNames.FILE);
    const saved = JsonFile.read(file);
    const kept = typeof saved === 'object' && saved !== null && 'mark' in saved ? saved.mark : undefined;
    if (typeof kept === 'string' && HostProcessNames.MARK.test(kept)) return new HostProcessNames(kept);
    const mark = crypto.randomBytes(4).toString('hex');
    JsonFile.write(file, { mark });
    return new HostProcessNames(mark);
  }

  // A new name for a process, which says what it's for (purpose, such as tab3 for the chat
  // of tab 3, in letters and digits): floqix-<mark>-tab3-<six hexadecimal digits>.
  newName(purpose: string) {
    return `${this.start}${purpose}-${crypto.randomBytes(3).toString('hex')}`;
  }

  // Whether the process named name is one this copy of the app started.
  isOwn(name: string) {
    return name.startsWith(this.start);
  }
}
