// A temporary folder of a test's own.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export class TempFolder {
  // Makes one, and gives its path.
  static make() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'host-server-'));
  }
}
