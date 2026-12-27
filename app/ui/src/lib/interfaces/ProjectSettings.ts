// What you set of a project in its settings (see ProjectSettingsDialog), and in New project as
// you make it: its name, the folder its sessions start in (path), and the most of its
// sessions that may run at the same time (maxConcurrentSessions), or undefined for any number
// (see ConcurrencyLimit).
export interface ProjectSettings {
  name: string;
  path: string;
  maxConcurrentSessions?: number;
}
