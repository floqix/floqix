// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the records of the claudes at work on hosts (see HostClaudeRecord), which run on
// while the app is closed, kept in a file in the app's data folder, by the ID of the tab each
// works for, for the app to take each up when it opens again (see TabClaudeManager.takeUp).
import path from 'node:path';
import { JsonFile } from '../../../../lib/jsonFile.main.ts';
import { SavedModelPick } from '../../../../lib/savedModelPick.ts';
import type { KeptCustomizations } from '../../../../lib/customizations/customized-projects/session-customizations/interfaces/KeptCustomizations.main.ts';
import type { HostClaudeRecord } from '../interfaces/HostClaudeRecord.main.ts';

export class HostClaudeRecords {
  // The file the records are kept in, in the app's data folder.
  private static readonly FILE = 'host-claudes.json';

  private readonly file: string;
  private readonly records: Map<number, HostClaudeRecord>;

  // The records in the app's data folder (folder), as they were last kept.
  constructor(folder: string) {
    this.file = path.join(folder, HostClaudeRecords.FILE);
    const saved = JsonFile.read(this.file);
    // The app wrote the file itself, whole (see JsonFile.write).
    const records = Array.isArray(saved) ? (saved as HostClaudeRecord[]) : [];
    this.records = new Map(records.map((record) => [record.tabId, HostClaudeRecords.read(record)]));
  }

  // Every record.
  all() {
    return [...this.records.values()];
  }

  // Keeps record, in place of any its tab had.
  keep(record: HostClaudeRecord) {
    this.records.set(record.tabId, record);
    this.write();
  }

  // Forgets the record of the tab with the ID tabId, if it has one.
  forget(tabId: number) {
    if (this.records.delete(tabId)) this.write();
  }

  // record as this version of the app keeps one. Each model and effort level picked is as
  // SavedModelPick reads it, as one kept before a pick left out what it left to Claude Code's settings
  // has null there.
  private static read(record: HostClaudeRecord): HostClaudeRecord {
    const waiting = record.waiting.map((message) => ({ ...message, pick: SavedModelPick.of(message.pick) }));
    const customizations = record.customizations && { customizations: HostClaudeRecords.customizationsRead(record.customizations) };
    return { ...record, pick: SavedModelPick.of(record.pick), waiting, ...customizations };
  }

  // What a claude started with (kept). Version 1.12.0 of the app had claude load copies in its project's
  // folder, and kept which (copies), where this one keeps the version of each on its host. So claude
  // counts as having none of those, and the chat's next message starts one that has them.
  private static customizationsRead(kept: KeptCustomizations): KeptCustomizations {
    return 'copies' in kept ? { ...kept, versions: {} } : kept;
  }

  // What the file holds of record: the same, with null for what each pick in it leaves to
  // Claude Code's settings (see SavedModelPick.withNulls).
  private static withPickNulls(record: HostClaudeRecord) {
    const waiting = record.waiting.map((message) => ({ ...message, pick: SavedModelPick.withNulls(message.pick) }));
    return { ...record, pick: SavedModelPick.withNulls(record.pick), waiting };
  }

  private write() {
    JsonFile.write(this.file, this.all().map(HostClaudeRecords.withPickNulls));
  }
}
