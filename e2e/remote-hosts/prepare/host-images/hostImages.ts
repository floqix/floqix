import fs from 'node:fs';
import path from 'node:path';
import { Docker } from '../../lib/docker.ts';
import { PreparedFiles } from '../../lib/preparedFiles.ts';
import { Programs } from '../../lib/programs.ts';

// The images of the tests' hosts, which the Dockerfile beside this file builds, one for each
// of its targets, and the SSH key that you log in to them with.
export class HostImages {
  private static readonly DOCKERFILE = path.join(import.meta.dirname, 'Dockerfile');
  private static readonly TARGETS = ['test-host', 'test-docker-host'];

  static async build() {
    const context = path.join(PreparedFiles.FOLDER, 'host-image');
    fs.mkdirSync(context);
    await Programs.check('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', PreparedFiles.USER_KEY]);
    fs.copyFileSync(`${PreparedFiles.USER_KEY}.pub`, path.join(context, 'user-key.pub'));
    fs.copyFileSync(PreparedFiles.AUTHORITY, path.join(context, 'authority.crt'));
    for (const target of HostImages.TARGETS) await Docker.check('build', '--file', HostImages.DOCKERFILE, '--target', target, '--tag', target, context);
  }
}
