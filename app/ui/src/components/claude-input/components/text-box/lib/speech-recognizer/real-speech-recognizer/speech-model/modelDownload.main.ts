// Runs in the main process (see speechModel.main.ts), without Electron, so its test can
// load it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ModelFile } from './ModelFile.main.ts';

// One download of the speech model's files into the folder they're kept in. A file takes
// its name there only once all of it has come and it has the SHA-256 it should, so a file
// that's there is whole, whatever stopped a download before, such as the app quitting.
// Those there already aren't downloaded again.
//
// get requests a URL, as fetch does, and onProgress is called each time more comes.
export class ModelDownload {
  private readonly folder: string;
  private readonly files: ModelFile[];
  private readonly get: (url: string, options: RequestInit) => Promise<Response>;
  private readonly onProgress: () => void;
  private readonly stopping = new AbortController();
  // How many of the files' bytes are there so far.
  private received = 0;

  constructor(folder: string, files: ModelFile[], get: (url: string, options: RequestInit) => Promise<Response>, onProgress: () => void) {
    this.folder = folder;
    this.files = files;
    this.get = get;
    this.onProgress = onProgress;
  }

  // Whether every one of files is in folder.
  static isComplete(folder: string, files: ModelFile[]) {
    return files.every((file) => fs.existsSync(path.join(folder, file.name)));
  }

  // Those of files that are in folder but corrupted, as when the disk is failing: their
  // SHA-256 is no longer the one the model came with. One that isn't there may be on its
  // way.
  static async corrupted(folder: string, files: ModelFile[]) {
    const corrupted: ModelFile[] = [];
    for (const file of files) {
      if (!ModelDownload.isComplete(folder, [file])) continue;
      const sha256 = await ModelDownload.sha256Of(path.join(folder, file.name)).catch(() => 'unreadable');
      if (sha256 !== file.sha256) corrupted.push(file);
    }
    return corrupted;
  }

  // Removes those from folder, so that the next download gets them again.
  static async removeCorrupted(folder: string, files: ModelFile[]) {
    for (const file of await ModelDownload.corrupted(folder, files)) await fs.promises.rm(path.join(folder, file.name), { force: true });
  }

  receivedBytes() {
    return this.received;
  }

  // Downloads what isn't there yet, and resolves once every file is. Rejects when one
  // doesn't come, or isn't the file it should be.
  async run() {
    await fs.promises.mkdir(this.folder, { recursive: true });
    for (const file of this.files) {
      if (ModelDownload.isComplete(this.folder, [file])) this.count(file.bytes);
      else await this.fetchFile(file);
    }
  }

  // Stops it, which makes run reject. What has come of a file so far goes.
  cancel() {
    this.stopping.abort();
  }

  private async fetchFile(file: ModelFile) {
    const target = path.join(this.folder, file.name);
    const part = `${target}.part`;
    try {
      const sha256 = await this.save(file.url, part);
      if (sha256 !== file.sha256) throw new Error(`${file.url} isn't the file it should be: its SHA-256 is ${sha256}.`);
      await fs.promises.rename(part, target);
    } finally {
      await fs.promises.rm(part, { force: true });
    }
  }

  // Saves what's at url in the file at part, and resolves with its SHA-256.
  private async save(url: string, part: string) {
    const response = await this.get(url, { signal: this.stopping.signal });
    if (!response.ok || !response.body) throw new Error(`${url} answered ${response.status}.`);
    const hash = crypto.createHash('sha256');
    const file = await fs.promises.open(part, 'w');
    try {
      for await (const chunk of response.body) {
        await file.write(chunk);
        hash.update(chunk);
        this.count(chunk.byteLength);
      }
      // All of it is on the disk before it takes its name, or a power cut could leave the
      // name to a file that isn't complete.
      await file.sync();
    } finally {
      await file.close();
    }
    return hash.digest('hex');
  }

  private static async sha256Of(file: string) {
    const hash = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
    return hash.digest('hex');
  }

  private count(bytes: number) {
    this.received += bytes;
    this.onProgress();
  }
}
