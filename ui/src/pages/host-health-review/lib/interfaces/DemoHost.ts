import type { Tab } from '../../../../lib/bridge.ts';

// A host as the demos have it: its name, its kind and what's under its name (where), as the
// Hosts page has them; the version of its host server, which the local machine has none of,
// and of its Claude Code; its sessions, and the names of its projects.
export interface DemoHost {
  key: string;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  where: string;
  version?: string;
  claudeVersion: string;
  sessions: Tab[];
  projects: string[];
}
