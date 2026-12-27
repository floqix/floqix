// What you set of a project in its settings (see ProjectSettingsDialog): its name, and the
// most of its sessions that may run at the same time (maxConcurrentSessions), or undefined
// for any number (see ConcurrencyLimit).
export interface ProjectSettings {
  name: string;
  maxConcurrentSessions?: number;
}
