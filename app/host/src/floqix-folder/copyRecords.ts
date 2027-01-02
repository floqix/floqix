// What Floqix last wrote in a project's .floqix folder (see FloqixFolder), which the folder keeps in
// its copies.json: a record of each copy there, by the copy's ID (see FoundCopy):
//
//   { "skills/deploy": { "hash": "5d41…", "writtenAt": "2026-…", "apps": ["9b2f…"] } }
//
// It has the copy's hash as it was written, and when, so that the app can say when the copy was last
// synced, and when it's no longer the same as yours, whether that's because it was changed in the
// project.
//
// It also names the apps that have the copy there, by their IDs (see InstanceId in the app), and counts
// for those alone. What else is in the folder, Floqix didn't write for the app: a project from someone
// else's machine can bring their folder along, with their copies and the records of them, which Claude
// would take for yours. Several apps can have one copy, as yours on two machines that share an SSH host
// do. Each then goes by what any of them wrote there last, and the copy stays until none has it.
//
// An app of version 1.11.0 gives no ID, and the records it wrote name no app. So a copy that it alone
// wrote counts for nothing to any other app, which writes its own in that one's place. Where the host
// server is newer than the app, it still goes by every record there, as it did before.
import { readFileSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Replacement } from '../replacement/replacement.ts';
import type { CopyRecord } from './CopyRecord.ts';

export class CopyRecords {
  private static readonly FILE = 'copies.json';

  // Who may read the file: only the user it's written as, as with the MCP servers' own, but on
  // Windows (see McpServerCopies), as a hash can give away what it's of when that's short.
  private static readonly MODE = 0o600;

  private readonly file: string;
  private readonly app?: string;

  // The records of the copies in the .floqix folder at folder, for the app whose ID is app, or for one
  // that gives none.
  constructor(folder: string, app?: string) {
    this.file = path.join(folder, CopyRecords.FILE);
    this.app = app;
  }

  // The record of each copy that the app has there, by the copy's ID.
  async read() {
    return this.ofApp(await this.all());
  }

  // The same, without waiting, as for a claude that's about to start.
  readNow() {
    try {
      return this.ofApp(CopyRecords.parse(readFileSync(this.file, 'utf8')));
    } catch {
      return new Map<string, CopyRecord>();
    }
  }

  // The record of each copy there that the app is to take out of the folder (see FloqixFolder.clear), by
  // the copy's ID: those that it has there, and those that name no app, as version 1.11.0 wrote them.
  async toClear() {
    const { app } = this;
    return new Map([...(await this.all())].filter(([, { apps = [] }]) => apps.length === 0 || (app !== undefined && apps.includes(app))));
  }

  // Whether no app has a copy there.
  async isEmpty() {
    return (await this.all()).size === 0;
  }

  // Whether another app has the copy with the ID id there.
  async isAnothers(id: string) {
    return this.others((await this.all()).get(id)).length > 0;
  }

  // Records that the copies in hashes, each one's hash by its ID, have just been written for the app.
  // The others that had one there still have it.
  async add(hashes: Map<string, string>) {
    const records = await this.all();
    const writtenAt = new Date().toISOString();
    const own = this.app === undefined ? [] : [this.app];
    for (const [id, hash] of hashes) records.set(id, { hash, writtenAt, apps: [...this.others(records.get(id)), ...own] });
    await this.write(records);
  }

  // Records that the app no longer has the copy with the ID id there. Once no app has it, its record
  // goes.
  async remove(id: string) {
    const records = await this.all();
    const record = records.get(id);
    if (!record) return;
    const apps = this.others(record);
    if (apps.length > 0) records.set(id, { ...record, apps });
    else records.delete(id);
    await this.write(records);
  }

  // Those of records that name the app, or all of them for one that gives no ID.
  private ofApp(records: Map<string, CopyRecord>) {
    const { app } = this;
    if (app === undefined) return records;
    return new Map([...records].filter(([, { apps = [] }]) => apps.includes(app)));
  }

  // The other apps that record names, or none without a record.
  private others(record?: CopyRecord) {
    return (record?.apps ?? []).filter((app) => app !== this.app);
  }

  // The record of each copy there, whichever apps have it, by the copy's ID.
  private async all() {
    return CopyRecords.parse(await fs.readFile(this.file, 'utf8').catch(() => ''));
  }

  private async write(records: Map<string, CopyRecord>) {
    const text = JSON.stringify(Object.fromEntries(records), null, 2);
    await Replacement.at(this.file, (to) => fs.writeFile(to, `${text}\n`, { mode: CopyRecords.MODE }));
  }

  // The records that text, what the file says, has, leaving out what doesn't read as one, which is all
  // of it for no text, as where there's no such file.
  private static parse(text: string) {
    try {
      const records: [string, unknown][] = Object.entries(JSON.parse(text));
      return new Map(records.filter((entry): entry is [string, CopyRecord] => CopyRecords.isRecord(entry[1])));
    } catch {
      return new Map<string, CopyRecord>();
    }
  }

  private static isRecord(value: unknown): value is CopyRecord {
    if (typeof value !== 'object' || value === null || !('hash' in value) || !('writtenAt' in value)) return false;
    const { hash, writtenAt } = value;
    const apps = 'apps' in value ? value.apps : [];
    const isWritten = typeof hash === 'string' && typeof writtenAt === 'string' && !Number.isNaN(Date.parse(writtenAt));
    return isWritten && Array.isArray(apps) && apps.every((app) => typeof app === 'string');
  }
}
