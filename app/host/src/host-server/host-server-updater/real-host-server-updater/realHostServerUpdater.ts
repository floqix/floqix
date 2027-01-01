// What updates the host server, in the container and on an SSH host alike (see "Updating
// itself" in CLAUDE.md, beside src/): it downloads the latest version from the website, tries it
// out, has that version's own installer put it in place of the one that runs, and stops the
// server, for Docker or systemd to start it again. Whatever goes wrong before then leaves the
// server running as it was, and goes to the log.
import { inspect } from 'node:util';
import { Refusal } from '../../../protocol/refusal.ts';
import { HostServerUpdater } from '../hostServerUpdater.ts';
import { DownloadedServer } from './downloaded-server/downloadedServer.ts';
import type { RealHostServerUpdaterOptions } from './RealHostServerUpdaterOptions.ts';

export class RealHostServerUpdater extends HostServerUpdater {
  // How long the server goes on for once it's told to restart, in ms, for its answer to get to
  // the app: in the container, all that carries it stops with the server.
  private static readonly ANSWER_MS = 500;

  private readonly options: RealHostServerUpdaterOptions;

  constructor(options: RealHostServerUpdaterOptions) {
    super();
    this.options = options;
  }

  protected async installLatest() {
    const { archive, version, log } = this.options;
    try {
      const latest = await DownloadedServer.download(archive);
      try {
        await this.replaceWith(latest);
      } finally {
        latest.remove();
      }
      log(`installed version ${latest.version} in place of ${version || 'one without a version'}`);
      return latest.version;
    } catch (error) {
      log(`updating the host server failed: ${inspect(error)}`);
      throw error;
    }
  }

  // Installs latest in place of the version that runs, once it's known to be another, and to
  // work here.
  private async replaceWith(latest: DownloadedServer) {
    const { kind, version } = this.options;
    // The website can take a few minutes to have a version that the app has heard of.
    if (latest.version === version) throw new Refusal(`The latest version to download is still ${version}, which is running already. Try again in a few minutes.`);
    await latest.tryOut();
    await latest.install(kind);
  }

  restart() {
    setTimeout(this.options.restart, RealHostServerUpdater.ANSWER_MS);
  }
}
