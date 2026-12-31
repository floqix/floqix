// What the copies.json of a project's .floqix folder says (see CopyRecords): which apps the folder is
// of, by their IDs, and the record of each copy, by the copy's ID:
//
//   { "apps": ["9b2f…"], "copies": { "skills/deploy": { "hash": "5d41…", "writtenAt": "2026-…" } } }
import type { JsonObject } from '../interfaces/JsonObject.ts';
import type { CopyRecord } from './CopyRecord.ts';

export class CopiesJson {
  readonly apps: string[];
  readonly records: Map<string, CopyRecord>;

  constructor(apps: string[], records = new Map<string, CopyRecord>()) {
    this.apps = apps;
    this.records = records;
  }

  // What text says, leaving out what doesn't read as what Floqix writes there, which is all of it for
  // no text, as where there's no such file.
  static parse(text: string) {
    try {
      const { apps, copies }: JsonObject = JSON.parse(text);
      const ids = Array.isArray(apps) ? apps.filter((app) => typeof app === 'string') : [];
      const records: [string, unknown][] = Object.entries(copies ?? {});
      return new CopiesJson(ids, new Map(records.filter((entry): entry is [string, CopyRecord] => CopiesJson.isRecord(entry[1]))));
    } catch {
      return new CopiesJson([]);
    }
  }

  // The same, as text for the file.
  text() {
    return `${JSON.stringify({ apps: this.apps, copies: Object.fromEntries(this.records) }, null, 2)}\n`;
  }

  private static isRecord(value: unknown): value is CopyRecord {
    if (typeof value !== 'object' || value === null || !('hash' in value) || !('writtenAt' in value)) return false;
    return typeof value.hash === 'string' && typeof value.writtenAt === 'string' && !Number.isNaN(Date.parse(value.writtenAt));
  }
}
