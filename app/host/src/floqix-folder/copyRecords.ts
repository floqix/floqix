// What Floqix last wrote in a project's .floqix folder (see FloqixFolder), which the folder keeps
// in its copies.json (see CopiesJson): the hash of each copy as it was written, and when, by the
// copy's ID (see FoundCopy). So the app can say when a copy was last synced, and when it's no longer
// the same as yours, whether that's because it was changed in the project.
//
// The file says which apps the folder is of too, by their IDs (see InstanceId in the app), and the
// records count for those alone. What else is in the folder, Floqix didn't write for the app: a
// project from someone else's machine can bring their folder along, with their copies and a record of
// them, which Claude would take for yours. So an app that comes to a folder that isn't of it starts the
// records anew (takeOver), and then copies everything there itself. A folder can be of several apps,
// as of yours on two machines that share an SSH host, or the two would take it from each other each
// time.
import { readFileSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CopiesJson } from './copiesJson.ts';
import type { CopyRecord } from './CopyRecord.ts';
import { Replacement } from './replacement.ts';

export class CopyRecords {
  private static readonly FILE = 'copies.json';

  // Who may read the file: only the user it's written as, as with the MCP servers' own (see
  // McpServerCopies), as a hash can give away what it's of when that's short.
  private static readonly MODE = 0o600;

  private readonly file: string;
  private readonly app: string;

  // The records of the copies in the .floqix folder at folder, for the app whose ID is app.
  constructor(folder: string, app: string) {
    this.file = path.join(folder, CopyRecords.FILE);
    this.app = app;
  }

  // Each copy's record, by the copy's ID, or none while the folder isn't of the app.
  async read() {
    return this.recordsIn(await this.kept());
  }

  // The same, without waiting, as for a claude that's about to start.
  readNow() {
    try {
      return this.recordsIn(CopiesJson.parse(readFileSync(this.file, 'utf8')));
    } catch {
      return new Map<string, CopyRecord>();
    }
  }

  // Has the folder be of the app, and of those it was of already. One that wasn't of the app loses
  // every record, though not the copies, as a claude of another app's may still run with one.
  async takeOver() {
    const { apps } = await this.kept();
    if (!apps.includes(this.app)) await this.write(new CopiesJson([...apps, this.app]));
  }

  // Records that the copies in hashes, each one's hash by its ID, have just been written.
  async add(hashes: Map<string, string>) {
    const kept = await this.kept();
    const writtenAt = new Date().toISOString();
    for (const [id, hash] of hashes) kept.records.set(id, { hash, writtenAt });
    await this.write(kept);
  }

  // Forgets the copies whose IDs are in ids, which have just been deleted.
  async remove(ids: string[]) {
    const kept = await this.kept();
    const known = ids.filter((id) => kept.records.delete(id));
    if (known.length > 0) await this.write(kept);
  }

  private recordsIn({ apps, records }: CopiesJson) {
    return apps.includes(this.app) ? records : new Map<string, CopyRecord>();
  }

  private async kept() {
    return CopiesJson.parse(await fs.readFile(this.file, 'utf8').catch(() => ''));
  }

  private async write(json: CopiesJson) {
    await Replacement.at(this.file, (to) => fs.writeFile(to, json.text(), { mode: CopyRecords.MODE }));
  }
}
