// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron: the
// ID that tells this copy of the app from every other, on this machine and on others. It's made at
// random the first time it's asked for, and kept in the app's data folder, so it stays the same from
// one start of the app to the next.
import crypto from 'node:crypto';
import path from 'node:path';
import { JsonFile } from '../jsonFile.main.ts';

export class InstanceId {
  // The file the ID is kept in, in the app's data folder.
  private static readonly FILE = 'instance.json';

  // An ID, a UUID.
  private static readonly ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

  // The ID of the copy of the app whose data folder is folder.
  static inFolder(folder: string) {
    const file = path.join(folder, InstanceId.FILE);
    const saved = JsonFile.read(file);
    const kept = typeof saved === 'object' && saved !== null && 'id' in saved ? saved.id : undefined;
    if (typeof kept === 'string' && InstanceId.ID.test(kept)) return kept;
    const id = crypto.randomUUID();
    InstanceId.keep(file, id);
    return id;
  }

  // Keeps id in file. When it can't, as when the disk is full, the ID holds only until the app quits.
  // It's asked for as the page reads your sessions, which an error here would keep from opening.
  private static keep(file: string, id: string) {
    try {
      JsonFile.write(file, { id });
    } catch (error) {
      console.error(`Couldn't keep the app's ID: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
