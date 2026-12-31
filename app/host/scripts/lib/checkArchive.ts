// The archive of the host server's files that an SSH host is set up from, and that the server
// updates itself from, as packaging/pack.sh packs it from this checkout, for the checks
// (check.ts, in container/ and in ssh-host/).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export class CheckArchive {
  private static readonly PACK = fileURLToPath(new URL('../../packaging/pack.sh', import.meta.url));

  // A version newer than any there is, for a check to update a server to.
  static readonly NEWER = '99.0.1';

  // Packs the files as version, or without one, and gives the archive.
  static pack(version = '') {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-check-'));
    const file = path.join(folder, 'host-server.tar.gz');
    const ran = spawnSync('sh', [CheckArchive.PACK, file, version], { encoding: 'utf8' });
    if (ran.status !== 0) throw new Error(`pack.sh failed: ${ran.error?.message ?? ran.stderr}`);
    const packed = fs.readFileSync(file);
    fs.rmSync(folder, { recursive: true });
    return packed;
  }
}
