import fs from 'node:fs';
import path from 'node:path';
import { HostServerVersions } from '../../hostServerVersions.ts';
import { PreparedFiles } from '../../preparedFiles.ts';
import { Answer } from '../web-server/answer.ts';
import type { SiteRequest } from '../web-server/siteRequest.ts';
import type { ImageIndex } from './interfaces/ImageIndex.ts';
import { Site } from './site.ts';

// ghcr.io, GitHub's registry of images, as Docker on a host pulls the app's container's image
// from it, with this checkout's own as the latest: a registry to read from, as the OCI's
// distribution specification has one. The image is in the files that docker save saved, each
// named by its digest, as Docker asks for it.
export class ImageRegistry extends Site {
  private static readonly IMAGE = '/v2/floqix/floqix/';
  private static readonly DIGEST = /\/sha256:([0-9a-f]{64})$/;
  // The annotation that has an image's tag.
  private static readonly TAG = 'org.opencontainers.image.ref.name';

  readonly names = ['ghcr.io'];
  // Which version of the image is the latest.
  latest = HostServerVersions.INSTALLED;

  async answer({ url }: SiteRequest) {
    if (url.pathname === '/v2/') return Answer.json({});
    const latest = this.latestImage();
    const digest = url.pathname === `${ImageRegistry.IMAGE}manifests/latest` ? latest.digest : `sha256:${ImageRegistry.DIGEST.exec(url.pathname)?.[1]}`;
    const file = path.join(PreparedFiles.IMAGE, 'blobs', 'sha256', digest.slice('sha256:'.length));
    if (!url.pathname.startsWith(ImageRegistry.IMAGE) || !fs.existsSync(file)) return Answer.json({ errors: [{ code: 'NAME_UNKNOWN', message: 'repository name not known to registry' }] }, 404);
    const type = url.pathname.startsWith(`${ImageRegistry.IMAGE}manifests/`) ? latest.mediaType : 'application/octet-stream';
    return Answer.file(file, type, { 'docker-content-digest': digest });
  }

  private latestImage() {
    // As docker save writes it.
    const { manifests } = JSON.parse(fs.readFileSync(path.join(PreparedFiles.IMAGE, 'index.json'), 'utf8')) as ImageIndex;
    const image = manifests.find(({ annotations }) => annotations[ImageRegistry.TAG] === this.latest);
    if (!image) throw new Error(`docker save saved no image of version ${this.latest}.`);
    return image;
  }
}
