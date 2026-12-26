import os from 'node:os';
import path from 'node:path';

// The files that prepare.ts makes once, before the tests start, for all of them to use, and
// where they are.
export class PreparedFiles {
  static readonly FOLDER = path.join(process.env.RUNNER_TEMP ?? os.tmpdir(), 'test-remote-hosts');

  // The certificate authority that the hosts trust, beside those they come with, and the
  // certificate that it has issued for the mock internet's sites, with its key.
  static readonly AUTHORITY = path.join(PreparedFiles.FOLDER, 'authority.crt');
  static readonly AUTHORITY_KEY = path.join(PreparedFiles.FOLDER, 'authority.key');
  static readonly CERTIFICATE = path.join(PreparedFiles.FOLDER, 'sites.crt');
  static readonly CERTIFICATE_KEY = path.join(PreparedFiles.FOLDER, 'sites.key');

  // The SSH key that you log in to the hosts with yourself, to run the app's command.
  static readonly USER_KEY = path.join(PreparedFiles.FOLDER, 'user-key');

  // This checkout's own host server for SSH hosts, as the website would publish it.
  static readonly HOST_SERVER = path.join(PreparedFiles.FOLDER, 'host-server.tar.gz');

  // The folder with this checkout's own image of the app's container, as docker save saves
  // one, which the mock registry serves.
  static readonly IMAGE = path.join(PreparedFiles.FOLDER, 'image');
}
