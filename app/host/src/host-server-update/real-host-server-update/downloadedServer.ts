// A version of the host server that has been downloaded, to update this one with: its files, as
// packaging/pack.sh, beside src/, packs them, in a temporary folder of their own until they're
// installed. What goes wrong with one is said for the user of the app, who sees it as the reason
// that the update failed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Protocol, type HostKind, type Response } from '../../protocol.ts';
import { Refusal } from '../../refusal.ts';
import { UpdateProgram } from './updateProgram.ts';

export class DownloadedServer {
  // How long its archive, of about 100 KB, has to download, in seconds.
  private static readonly DOWNLOAD_SECONDS = 60;

  // Which version it is.
  readonly version: string;

  private readonly folder: string;

  // The one whose files are in folder.
  private constructor(folder: string) {
    this.folder = folder;
    this.version = fs.readFileSync(path.join(folder, 'version'), 'utf8').trim();
  }

  // Downloads the archive at url, and extracts it.
  static async download(url: string) {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-update-'));
    const archive = path.join(folder, 'files.tar.gz');
    try {
      await UpdateProgram.run('curl', ['-fsSL', '--max-time', String(DownloadedServer.DOWNLOAD_SECONDS), '-o', archive, url]);
      await UpdateProgram.run('tar', ['-xzf', archive, '-C', folder]);
      fs.rmSync(archive);
      return new DownloadedServer(folder);
    } catch (error) {
      fs.rmSync(folder, { recursive: true, force: true });
      throw new Refusal(`Couldn't download the latest version of the host server: ${UpdateProgram.reasonOf(error)}`, { cause: error });
    }
  }

  // Fails unless it starts here, on this server's own Node, and speaks the protocol that the app
  // does, as one that didn't would leave the app unable to reach this host. It says hello to it,
  // as the app does, over its stdin and stdout. Meanwhile it has a data folder of its own, as this
  // server is still using the one here.
  async tryOut() {
    const hello = `${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION } })}\n`;
    const data = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-update-'));
    let answer: Response;
    try {
      const printed = await UpdateProgram.run(process.execPath, [path.join(this.folder, 'src', 'main.ts'), 'stdio'], hello, { HOST_SERVER_DATA: data });
      // What the host server prints there is its messages, a line each (see protocol.ts).
      answer = JSON.parse(printed.split('\n')[0]) as Response;
    } catch (error) {
      throw new Refusal(`Version ${this.version} of the host server doesn't start here.`, { cause: error });
    } finally {
      fs.rmSync(data, { recursive: true, force: true });
    }
    if ('error' in answer) throw new Refusal(answer.error.message);
  }

  // Installs it in place of the host server that's here, with its own installer for kind, which
  // knows what it needs there.
  async install(kind: HostKind) {
    try {
      await UpdateProgram.run('sh', [path.join(this.folder, 'packaging', kind, 'install.sh')]);
    } catch (error) {
      throw new Refusal(`Couldn't install version ${this.version} of the host server: ${UpdateProgram.reasonOf(error)}`, { cause: error });
    }
  }

  // Deletes its files here, once it's installed, or isn't going to be.
  remove() {
    fs.rmSync(this.folder, { recursive: true, force: true });
  }
}
