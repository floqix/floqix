import fs from 'node:fs';
import path from 'node:path';
import { HostServerVersions } from '../../lib/hostServerVersions.ts';
import { PreparedFiles } from '../../lib/preparedFiles.ts';
import { Programs } from '../../lib/programs.ts';

// The host server that SSH hosts are set up with, and that both kinds of host update themselves
// to, as this checkout packs it, and as the website would publish it, in each version (see
// HostServerVersions, and FloqixSite).
export class HostServerArchive {
  private static readonly PACK = path.join(import.meta.dirname, '..', '..', '..', '..', 'app', 'host', 'packaging', 'pack.sh');

  static async pack() {
    for (const version of HostServerVersions.ALL) await Programs.check('sh', [HostServerArchive.PACK, PreparedFiles.hostServer(version), version]);
    await HostServerArchive.packBroken();
  }

  // The newer version as it would be if it needed a newer Node than hosts have, whose modules
  // aren't in theirs.
  private static async packBroken() {
    const files = path.join(PreparedFiles.FOLDER, 'broken-host-server');
    fs.mkdirSync(files);
    await Programs.check('tar', ['--extract', '--file', PreparedFiles.hostServer(HostServerVersions.NEWER), '--directory', files]);
    fs.appendFileSync(path.join(files, 'src', 'main.ts'), "import 'node:only-in-a-newer-node';\n");
    await Programs.check('tar', ['--create', '--gzip', '--file', PreparedFiles.BROKEN_HOST_SERVER, '--directory', files, '.']);
  }
}
