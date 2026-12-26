import path from 'node:path';
import { PreparedFiles } from '../lib/preparedFiles.ts';
import { Programs } from '../lib/programs.ts';

// The host server for SSH hosts, as this checkout packs it, and as the website would publish
// it (see FloqixSite).
export class HostServerArchive {
  private static readonly PACK = path.join(import.meta.dirname, '..', '..', '..', 'app', 'host', 'packaging', 'ssh-host', 'pack.sh');

  static async pack() {
    await Programs.check('sh', [HostServerArchive.PACK, PreparedFiles.HOST_SERVER]);
  }
}
