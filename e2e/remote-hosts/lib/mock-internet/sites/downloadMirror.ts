import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { PreparedFiles } from '../../preparedFiles.ts';
import { Answer } from '../web-server/answer.ts';
import type { SiteRequest } from '../web-server/siteRequest.ts';
import { Site } from './site.ts';

// A mirror of a real site that hosts download something big from, such as nodejs.org: its own
// files, each downloaded from there once, the first time a host asks for it, and kept on the
// runner for the others, as nearly every test sets up a host.
export class DownloadMirror extends Site {
  private static readonly FOLDER = path.join(PreparedFiles.FOLDER, 'downloads');
  // The downloads that are under way, by the file they go in.
  private static readonly underWay = new Map<string, Promise<number>>();

  readonly names: readonly string[];

  // The mirror of the site called name.
  constructor(name: string) {
    super();
    this.names = [name];
  }

  async answer({ url }: SiteRequest) {
    const file = path.join(DownloadMirror.FOLDER, url.hostname, url.pathname);
    const status = fs.existsSync(file) ? 200 : await DownloadMirror.downloadOnce(url, file);
    return status === 200 ? Answer.file(file, 'application/octet-stream') : Answer.page('Not there', `<h1>${status}</h1>`, status);
  }

  // Downloads url to file, once, however many hosts ask for it meanwhile, and resolves with the
  // status that the site answered with.
  private static downloadOnce(url: URL, file: string) {
    let download = DownloadMirror.underWay.get(file);
    if (!download) {
      download = DownloadMirror.download(url, file).finally(() => DownloadMirror.underWay.delete(file));
      DownloadMirror.underWay.set(file, download);
    }
    return download;
  }

  private static async download(url: URL, file: string) {
    const { status, body } = await fetch(url);
    if (status !== 200 || !body) return status;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const partial = `${file}.partial`;
    await pipeline(body, fs.createWriteStream(partial));
    fs.renameSync(partial, file);
    return status;
  }
}
