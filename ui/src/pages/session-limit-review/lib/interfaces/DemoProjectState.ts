import type { DemoSession } from './DemoSession.ts';

// A demo's project as it stands: how many of its sessions may run at once (limit), or
// null for as many as you like; its sessions; those waiting their turn, by ID, the next
// first (line); and the one whose chat is open (selectedId).
export interface DemoProjectState {
  limit: number | null;
  sessions: DemoSession[];
  line: number[];
  selectedId: number;
}
