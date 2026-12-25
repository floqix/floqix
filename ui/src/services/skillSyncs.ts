// Which skills are synced to which hosts, for the Skills page, which shows where each one
// is, and for the + menu of a session on a host. The main process keeps the syncs and does
// the copying (see SkillSyncs in src/lib/skill-syncs/skillSyncs.main.ts), and says each time one changes.
//
// One SkillSyncs keeps them for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (SkillSyncs.Context), and a component gets it with SkillSyncs.useSkillSyncs.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { SkillSync, SyncTarget } from '@/lib/bridge';

export class SkillSyncs {
  // Hands the one SkillSyncs down from renderer.tsx. It holds null outside it.
  static readonly Context = createContext<SkillSyncs | null>(null);

  private syncs: SkillSync[] = [];
  private readonly listeners = new Set<() => void>();

  // Follows what the main process says, from the moment the page loads.
  constructor() {
    window.skills.onSyncs(this.take);
    void window.skills.loadSyncs().then(this.take);
  }

  // The SkillSyncs that renderer.tsx made, for a component that shows where skills are
  // synced, which draws again each time a sync changes.
  static useSkillSyncs(): SkillSyncs {
    const syncs = useContext(SkillSyncs.Context);
    if (!syncs) throw new Error('useSkillSyncs found no SkillSyncs.Context above it (see renderer.tsx).');
    useSyncExternalStore(syncs.subscribe, syncs.snapshot);
    return syncs;
  }

  // Where the skill in the folder skill is synced.
  of(skill: string) {
    return this.syncs.filter((sync) => sync.skill === skill);
  }

  // How the skill in the folder skill stands on target, or undefined when it isn't synced
  // there.
  on(skill: string, target: SyncTarget) {
    return this.syncs.find((sync) => sync.skill === skill && sync.hostId === target.host.id && sync.folder === target.folder);
  }

  // The skills synced to folder on the host with the ID hostId, by their folders.
  skillsIn(hostId: number, folder: string) {
    return this.syncs.filter((sync) => sync.hostId === hostId && sync.folder === folder).map((sync) => sync.skill);
  }

  // Syncs the skill in the folder skill to folder on the host with the ID hostId, trying
  // again if it failed, or no longer syncs it there (on).
  turn(skill: string, hostId: number, folder: string, on: boolean) {
    window.skills.sync(skill, hostId, folder, on).catch((error: unknown) => console.error("Couldn't sync the skill:", error));
  }

  private readonly take = (syncs: SkillSync[]) => {
    this.syncs = syncs;
    for (const listener of this.listeners) listener();
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.syncs;
}
