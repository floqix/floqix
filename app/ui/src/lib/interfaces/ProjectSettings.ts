// What a project's settings change (see ProjectSettingsDialog): its name, and the most of
// its sessions that may run at the same time (maxConcurrentSessions), or undefined for any
// number, as in Project.
export interface ProjectSettings {
  name: string;
  maxConcurrentSessions?: number;
}
