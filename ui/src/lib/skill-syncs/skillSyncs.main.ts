// Runs in the main process (see the top of main.ts): the skills synced to hosts (see
// SkillSyncList), kept in the app's data folder, for the Skills page and the + menu of a
// session on a host, which ask for them and change them through window.skills (see
// preload.ts) and are told each time one changes ('skills:syncs').
//
// The skills are checked against those on a host as the app connects to it, as the Skills
// page opens, and as a session there gets a message (check), so an edit on the local
// machine reaches the host, and a skill deleted there comes back.
import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { Bridge } from '../bridge/bridge.main.ts';
import { HostConnections } from '../host-connections/hostConnections.main.ts';
import type { Host } from '../interfaces/Host.ts';
import type { Project } from '../interfaces/Project.ts';
import { JsonFile } from '../jsonFile.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';
import { SyncTargets } from '../syncTargets.ts';
import type { SyncRecord } from './interfaces/SyncRecord.main.ts';
import { SkillSyncList } from './skill-sync-list/skillSyncList.main.ts';

export class SkillSyncs {
  private static readonly syncedListeners: ((hostId: number, folder: string) => void)[] = [];
  // Made the first time it's needed, once the app's data folder is known (see list).
  private static made: SkillSyncList | undefined;

  static {
    Bridge.handle('skills:load-syncs', () => SkillSyncs.list().list());
    Bridge.handle('skills:sync', (_event, skill, hostId, folder, on) => {
      if (typeof skill !== 'string' || !path.isAbsolute(skill) || !Number.isSafeInteger(hostId) || typeof folder !== 'string' || !path.posix.isAbsolute(folder)) return;
      SkillSyncs.list().turn(skill, hostId, folder, on === true);
    });
    HostConnections.onStatus((hostId, status) => SkillSyncs.list().hostChanged(hostId, status));
    SessionStore.onTabs((tabs) => SkillSyncs.keepTargets(tabs));
  }

  // Checks the skills of the project that a session in folder on the host with the ID hostId
  // works in.
  static check(hostId: number, folder: string) {
    void SkillSyncs.list().check(hostId, SyncTargets.projectFolder(folder));
  }

  // Checks every skill synced anywhere.
  static checkAll() {
    SkillSyncs.list().checkAll();
  }

  // Only skills, the folders of those on the Skills page, stay synced.
  static keepSkills(skills: string[]) {
    SkillSyncs.list().keepSkills(skills);
  }

  // Calls listener each time the skills in a project's folder on a host have changed.
  static onSynced(listener: (hostId: number, folder: string) => void) {
    SkillSyncs.syncedListeners.push(listener);
  }

  private static file() {
    return path.join(app.getPath('userData'), 'skill-syncs.json');
  }

  private static list() {
    SkillSyncs.made ??= new SkillSyncList({
      saved: SkillSyncs.saved(),
      connectionOf: (hostId) => HostConnections.of(hostId),
      onChange: (records) => {
        JsonFile.write(SkillSyncs.file(), { syncs: records });
        SkillSyncs.tell();
      },
      onSynced: (hostId, folder) => {
        for (const listener of SkillSyncs.syncedListeners) listener(hostId, folder);
      },
    });
    return SkillSyncs.made;
  }

  // The syncs as they were last saved. The file holds what onChange wrote, which is all that
  // writes it; what tells one sync from another is still checked.
  private static saved() {
    const saved = JsonFile.read(SkillSyncs.file()) as { syncs?: unknown } | undefined;
    if (!Array.isArray(saved?.syncs)) return [];
    return saved.syncs.filter(
      (each): each is SyncRecord => typeof each === 'object' && each !== null && typeof each.skill === 'string' && Number.isSafeInteger(each.hostId) && typeof each.folder === 'string',
    );
  }

  // Forgets the syncs to hosts and projects that aren't in what the page saved (tabs), when
  // that says which there are.
  private static keepTargets(tabs: unknown) {
    if (typeof tabs !== 'object' || tabs === null || !('hosts' in tabs) || !Array.isArray(tabs.hosts)) return;
    const projects = 'projects' in tabs && Array.isArray(tabs.projects) ? tabs.projects : [];
    // The page's own hosts and projects, which it saved as these interfaces have them.
    const targets = SyncTargets.of(tabs.hosts as Host[], projects as Project[]);
    SkillSyncs.list().keepTargets(targets.map(({ host, folder }) => ({ hostId: host.id, folder })));
  }

  private static tell() {
    const syncs = SkillSyncs.list().list();
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'skills:syncs', syncs);
  }
}
