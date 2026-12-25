import type { Tab } from '../../../../lib/bridge.ts';

// A host as the review's demos have it: its name, its kind and what's under its name
// (where), as the Hosts page has them; whether the app could connect (connected), or the
// host refused it as too old for this version of the app (too-old); the version of its
// host server (version), which the local machine has none of, as it runs the app's own;
// whether it's a container on the local machine (local), which the app can recreate
// itself; and its sessions.
export interface DemoHost {
  key: string;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  where: string;
  status: 'connected' | 'too-old';
  version?: string;
  local?: boolean;
  sessions: Tab[];
}
