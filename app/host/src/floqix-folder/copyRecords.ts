// What Floqix last wrote in a project's .floqix folder (see FloqixFolder), which the folder keeps
// in its copies.json: the hash of each copy as it was written, and when. So the app can say when a
// copy was last synced, and when it's no longer the same as yours, whether that's because it was
// changed in the project.
//
// A copy goes by its ID here (see FoundCopy). One written before Floqix kept this has no record.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { CopyRecord } from './CopyRecord.ts';
import { Replacement } from './replacement.ts';

export class CopyRecords {
  private static readonly FILE = 'copies.json';

  // Who may read the file: only the user it's written as, as with the MCP servers' own (see
  // McpServerCopies), as a hash can give away what it's of when that's short.
  private static readonly MODE = 0o600;

  private readonly file: string;

  // The records of the copies in the .floqix folder at folder.
  constructor(folder: string) {
    this.file = path.join(folder, CopyRecords.FILE);
  }

  // Each copy's record, by the copy's ID, or none when the file isn't there, or holds no such
  // thing, as only Floqix writes it.
  async read() {
    try {
      const records: [string, unknown][] = Object.entries(JSON.parse(await fs.readFile(this.file, 'utf8')));
      return new Map(records.filter((entry): entry is [string, CopyRecord] => CopyRecords.isRecord(entry[1])));
    } catch {
      return new Map<string, CopyRecord>();
    }
  }

  // Records that the copies in hashes, each one's hash by its ID, have just been written.
  async add(hashes: Map<string, string>) {
    const records = await this.read();
    const writtenAt = new Date().toISOString();
    for (const [id, hash] of hashes) records.set(id, { hash, writtenAt });
    await this.write(records);
  }

  // Forgets the copies whose IDs are in ids, which have just been deleted.
  async remove(ids: string[]) {
    const records = await this.read();
    const known = ids.filter((id) => records.delete(id));
    if (known.length > 0) await this.write(records);
  }

  private async write(records: Map<string, CopyRecord>) {
    const text = JSON.stringify(Object.fromEntries(records), null, 2);
    await Replacement.at(this.file, (to) => fs.writeFile(to, `${text}\n`, { mode: CopyRecords.MODE }));
  }

  private static isRecord(value: unknown): value is CopyRecord {
    if (typeof value !== 'object' || value === null || !('hash' in value) || !('writtenAt' in value)) return false;
    return typeof value.hash === 'string' && typeof value.writtenAt === 'string' && !Number.isNaN(Date.parse(value.writtenAt));
  }
}
