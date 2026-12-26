import fs from 'node:fs';
import path from 'node:path';
import { Docker } from '../lib/docker.ts';
import { PreparedFiles } from '../lib/preparedFiles.ts';
import { Programs } from '../lib/programs.ts';

// The image of the app's container, as this checkout builds it, and as a release would
// publish it, in the files that the mock registry serves it from (see ImageRegistry).
export class ContainerImage {
  // The folder it builds from, and the Dockerfile there.
  private static readonly HOST = path.join(import.meta.dirname, '..', '..', '..', 'app', 'host');
  private static readonly DOCKERFILE = path.join(ContainerImage.HOST, 'packaging', 'container', 'Dockerfile');
  // The image, and the same for the tests' hosts, which container-image/Dockerfile builds.
  private static readonly NAME = 'test-container';
  private static readonly FOR_HOSTS = 'test-container-for-hosts';

  static async build() {
    await Docker.check('build', '--file', ContainerImage.DOCKERFILE, '--tag', ContainerImage.NAME, ContainerImage.HOST);
    const context = path.join(PreparedFiles.FOLDER, 'container-image');
    fs.mkdirSync(context);
    fs.copyFileSync(PreparedFiles.AUTHORITY, path.join(context, 'authority.crt'));
    await Docker.check('build', '--file', path.join(import.meta.dirname, 'container-image', 'Dockerfile'), '--tag', ContainerImage.FOR_HOSTS, context);
    await ContainerImage.save();
  }

  private static async save() {
    const archive = `${PreparedFiles.IMAGE}.tar`;
    await Docker.check('save', '--output', archive, ContainerImage.FOR_HOSTS);
    fs.mkdirSync(PreparedFiles.IMAGE);
    await Programs.check('tar', ['--extract', '--file', archive, '--directory', PreparedFiles.IMAGE]);
    fs.rmSync(archive);
  }
}
