// A folder with a name, which tabs can be in (see Sessions): on this computer, or on
// the host numbered hostId, when it has one. open says whether the sidebar shows its
// tabs. maxConcurrentSessions is the most of its sessions that may run at the same time,
// while the rest wait their turn (see SessionLine), or undefined for any number.
export interface Project {
  id: number;
  name: string;
  path: string;
  open: boolean;
  hostId?: number;
  maxConcurrentSessions?: number;
}
