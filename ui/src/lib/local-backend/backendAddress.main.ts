// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where the app reaches its local backend (see LocalBackend), which only programs
// of the same user's can connect to: a named pipe on Windows, and a Unix socket elsewhere,
// as the user agreed. Node uses the two alike, so this is the only place that tells them
// apart. The address holds an ID that's made at random the first time and kept in the
// backend's folder, so each of the app's data folders has a backend of its own.
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { JsonFile } from '../jsonFile.main.ts';

export class BackendAddress {
  // The file the ID is kept in, in the backend's folder.
  private static readonly FILE = 'backend.json';

  private static readonly ID = /^[0-9a-f]{32}$/;

  // The longest path a Unix socket can have, in bytes: macOS takes 103, and Linux 107.
  private static readonly MAX_SOCKET_PATH = 100;

  // The address of the backend whose folder is folder. A socket is in that folder, or where
  // its path would be too long there, in the system's temporary folder.
  static in(folder: string) {
    const id = BackendAddress.idIn(folder);
    if (process.platform === 'win32') return `\\\\.\\pipe\\floqix-${id}`;
    const socket = path.join(folder, 'backend.sock');
    return Buffer.byteLength(socket) <= BackendAddress.MAX_SOCKET_PATH ? socket : path.join(os.tmpdir(), `floqix-${id}.sock`);
  }

  private static idIn(folder: string) {
    const file = path.join(folder, BackendAddress.FILE);
    const saved = JsonFile.read(file);
    const kept = typeof saved === 'object' && saved !== null && 'id' in saved ? saved.id : undefined;
    if (typeof kept === 'string' && BackendAddress.ID.test(kept)) return kept;
    const id = crypto.randomBytes(16).toString('hex');
    JsonFile.write(file, { id });
    return id;
  }
}
