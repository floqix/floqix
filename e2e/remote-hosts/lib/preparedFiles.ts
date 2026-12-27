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

  // The newer version of the host server, but one that doesn't start on the tests' hosts.
  static readonly BROKEN_HOST_SERVER = path.join(PreparedFiles.FOLDER, 'host-server-broken.tar.gz');

  // The folder with this checkout's own image of the app's container, in each version of it,
  // as docker save saves them, which the mock registry serves.
  static readonly IMAGE = path.join(PreparedFiles.FOLDER, 'image');

  // This checkout's own host server, as the website would publish it as version, which SSH
  // hosts are set up with, and which both kinds of host update themselves to.
  static hostServer(version: string) {
    return path.join(PreparedFiles.FOLDER, `host-server-${version}.tar.gz`);
  }
}
