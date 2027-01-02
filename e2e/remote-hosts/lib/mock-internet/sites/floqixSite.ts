import path from 'node:path';
import { HostServerVersions } from '../../hostServerVersions.ts';
import { PreparedFiles } from '../../preparedFiles.ts';
import { SiteAnswer } from '../siteAnswer.ts';
import type { SiteRequest } from '../siteRequest.ts';
import { Site } from './site.ts';

// floqix.com, as the app's command for an SSH host reaches it, and a host server that updates
// itself, which publishes this checkout's own script and host server, as a release would (see
// "Publishing" in site/CLAUDE.md).
export class FloqixSite extends Site {
  private static readonly SCRIPT = path.join(import.meta.dirname, '..', '..', '..', '..', '..', 'site', 'host.sh');

  readonly names = ['floqix.com'];
  // Which version of the host server is the latest.
  latest = HostServerVersions.INSTALLED;

  async answer({ url }: SiteRequest) {
    if (url.pathname === '/host.sh') return SiteAnswer.file(FloqixSite.SCRIPT, 'application/x-sh');
    if (url.pathname === '/host-server.tar.gz') return SiteAnswer.file(PreparedFiles.hostServer(this.latest), 'application/gzip');
    return SiteAnswer.page('Not found', '<h1>404</h1>', 404);
  }
}
