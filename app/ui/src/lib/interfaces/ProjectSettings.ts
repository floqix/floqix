// A project's name, and the most of its sessions that may run at the same time
// (maxConcurrentSessions), or undefined for any number, as in Project, which its settings
// change (see ProjectFolderSettings).
export interface ProjectSettings {
  name: string;
  maxConcurrentSessions?: number;
}
