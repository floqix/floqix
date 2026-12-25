// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: which skills are synced to which folders on hosts, and the copying of them (see
// SkillSyncs, which has the app's one). A skill goes from the local machine to the host,
// never back: the host server says which skills the folder has now, with a hash of each
// (see SyncedSkills in host/src/synced-skills/), and the app copies those that differ, and
// deletes those you turned off.
//
// What can't be done while a host is offline waits, across runs of the app too, for the
// next check, which comes once the app connects to it.
import type { HostStatus, SkillSync } from '../bridge.ts';
import type { HostConnection } from '../host-connection/hostConnection.main.ts';
import type { SkillSyncListOptions } from './interfaces/SkillSyncListOptions.main.ts';
import type { SyncRecord } from './interfaces/SyncRecord.main.ts';
import { SkillCopy } from './skillCopy.main.ts';

export class SkillSyncList {
  // What a host server from before it had synced skills answers.
  private static readonly NO_SUCH_METHOD = /^The host server has no (?:method|request) called /;

  private readonly options: SkillSyncListOptions;
  private records: SyncRecord[];
  // The checks of each folder on a host, one after another, by SkillSyncList.place.
  private readonly checks = new Map<string, Promise<void>>();

  constructor(options: SkillSyncListOptions) {
    this.options = options;
    this.records = options.saved;
  }

  // Every sync, but those turned off that wait to be deleted, as the page shows them.
  list(): SkillSync[] {
    return this.records
      .filter((record) => !record.off)
      .map((record) => {
        const { skill, hostId, folder, syncedAt, problem } = record;
        return { skill, hostId, folder, state: this.stateOf(record), syncedAt, problem };
      });
  }

  // Syncs skill to folder on the host with the ID hostId from now on, or no longer (on),
  // which deletes it there. One that's on already is tried again, as Retry does.
  turn(skill: string, hostId: number, folder: string, on: boolean) {
    const now = this.records.find((each) => each.skill === skill && each.hostId === hostId && each.folder === folder);
    if (!now && !on) return;
    const next: SyncRecord = { skill, hostId, folder, syncedAt: now?.syncedAt, ...(on ? { pending: true } : { off: true }) };
    this.change(now ? this.records.map((each) => (each === now ? next : each)) : [...this.records, next]);
    void this.check(hostId, folder);
  }

  // Has every skill that isn't in skills, those on the Skills page, synced nowhere.
  keepSkills(skills: string[]) {
    for (const { skill, hostId, folder, off } of this.records) if (!off && !skills.includes(skill)) this.turn(skill, hostId, folder, false);
  }

  // Forgets the syncs to any folder that isn't in targets, as its host or its project has
  // been removed from the app, which changes nothing on the host.
  keepTargets(targets: { hostId: number; folder: string }[]) {
    const kept = this.records.filter((record) => targets.some(({ hostId, folder }) => record.hostId === hostId && record.folder === folder));
    if (kept.length < this.records.length) this.change(kept);
  }

  // The app can reach the host with the ID hostId, or no longer can.
  hostChanged(hostId: number, status: HostStatus) {
    if (!this.records.some((record) => record.hostId === hostId)) return;
    if (status === 'connected') this.checkHost(hostId);
    else this.options.onChange(this.records);
  }

  // Checks every folder that has skills synced to it, on every host the app can reach.
  checkAll() {
    for (const hostId of new Set(this.records.map((record) => record.hostId))) this.checkHost(hostId);
  }

  // Has folder on the host with the ID hostId hold the skills synced there, each as it is
  // on the local machine now. Resolves once it has, or can't.
  check(hostId: number, folder: string) {
    const place = SkillSyncList.place(hostId, folder);
    // One that fails, as when the syncs can't be saved, doesn't keep the next from running.
    const checked = (this.checks.get(place) ?? Promise.resolve())
      .then(() => this.sync(hostId, folder))
      .catch((error: unknown) => console.error(`Couldn't check the skills in ${folder}:`, error));
    this.checks.set(place, checked);
    return checked;
  }

  private static place(hostId: number, folder: string) {
    return `${hostId} ${folder}`;
  }

  private checkHost(hostId: number) {
    for (const folder of new Set(this.recordsAt(hostId).map((record) => record.folder))) void this.check(hostId, folder);
  }

  private recordsAt(hostId: number, folder?: string) {
    return this.records.filter((record) => record.hostId === hostId && (folder === undefined || record.folder === folder));
  }

  // The connection to the host with the ID hostId, while the app has one.
  private connected(hostId: number) {
    const connection = this.options.connectionOf(hostId);
    return connection?.status() === 'connected' ? connection : undefined;
  }

  private stateOf(record: SyncRecord): SkillSync['state'] {
    if (record.pending) return this.connected(record.hostId) ? 'syncing' : 'waiting';
    return record.problem === undefined ? 'synced' : 'failed';
  }

  // Does what check says, one skill after another: first those to delete, so another by the
  // same name can take its place.
  private async sync(hostId: number, folder: string) {
    const connection = this.connected(hostId);
    if (!connection || this.recordsAt(hostId, folder).length === 0) return;
    let there: Map<string, string>;
    try {
      const { skills } = await connection.request('syncedSkills', { folder });
      there = new Map(skills.map(({ name, hash }) => [name, hash]));
    } catch (error) {
      for (const record of this.recordsAt(hostId, folder)) this.failed(record, connection, error);
      return;
    }
    let changed = false;
    for (const record of this.recordsAt(hostId, folder).filter((each) => each.off)) changed = (await this.delete(record, connection, there)) || changed;
    const names = new Set<string>();
    for (const record of this.recordsAt(hostId, folder).filter((each) => !each.off)) {
      const name = SkillCopy.nameOf(record.skill);
      if (names.has(name)) this.failed(record, connection, new Error(`Another skill whose folder is called ${name} is synced there.`));
      else changed = (await this.copy(record, connection, there)) || changed;
      names.add(name);
    }
    if (changed) this.options.onSynced(hostId, folder);
  }

  // Deletes the skill of record from its folder, whose skills are there, by name, and
  // forgets the sync. Says whether that changed the folder.
  private async delete(record: SyncRecord, connection: HostConnection, there: Map<string, string>) {
    const name = SkillCopy.nameOf(record.skill);
    const found = there.has(name);
    try {
      if (found) await connection.request('removeSyncedSkill', { folder: record.folder, name });
    } catch (error) {
      // Kept, for the next check to try again.
      console.error(`Couldn't delete the skill ${name} on ${connection.host.name}:`, error);
      return false;
    }
    there.delete(name);
    this.change(this.records.filter((each) => each !== record));
    return found;
  }

  // Copies the skill of record to its folder, whose skills are there, by name and hash,
  // unless it's the same there. Says whether that changed the folder.
  private async copy(record: SyncRecord, connection: HostConnection, there: Map<string, string>) {
    const name = SkillCopy.nameOf(record.skill);
    let now: SyncRecord | undefined = record;
    try {
      const copy = await SkillCopy.read(record.skill);
      const same = there.get(name) === copy.hash;
      if (same && !record.pending && record.problem === undefined) return false;
      if (!same) {
        now = this.update(record, { pending: true, problem: undefined });
        if (!now) return false;
        await connection.request('syncSkill', { folder: record.folder, name, files: copy.files });
      }
      this.update(now, { pending: undefined, problem: undefined, syncedAt: Date.now() });
      return !same;
    } catch (error) {
      if (now) this.failed(now, connection, error);
      return false;
    }
  }

  // The sync of record couldn't be done (error). While the host is offline, that's why, and
  // it waits for it.
  private failed(record: SyncRecord, connection: HostConnection, error: unknown) {
    if (record.off) return;
    if (connection.status() !== 'connected') {
      this.options.onChange(this.records);
      return;
    }
    const message = error instanceof Error ? error.message : String(error);
    this.update(record, { pending: undefined, problem: SkillSyncList.NO_SUCH_METHOD.test(message) ? SkillSyncList.tooOld(connection) : message });
  }

  // Changes record, and gives it as it is then, or undefined when it has been changed or
  // forgotten meanwhile, as when you turn it off, which stays as it is.
  private update(record: SyncRecord, changes: Partial<SyncRecord>) {
    if (!this.records.includes(record)) return undefined;
    const next = { ...record, ...changes };
    this.change(this.records.map((each) => (each === record ? next : each)));
    return next;
  }

  private change(records: SyncRecord[]) {
    this.records = records;
    this.options.onChange(records);
  }

  // Why nothing can be synced to the host connection is to, whose host server is too old
  // for it, and what to do about it (see HostWorktrees, whose words these are).
  private static tooOld({ host: { name, linux } }: HostConnection) {
    return linux
      ? `The host server on ${name} is too old to sync skills. To update it, restart Floqix, then add the host again from New project, at the same address.`
      : `The container ${name} is too old to sync skills. To update it, recreate it from the latest image.`;
  }
}
