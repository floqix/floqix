import type { HostKind, Tab } from '@/lib/bridge';

// A container or an SSH host on the demo's Hosts page, with something wrong on each: its ID;
// its name, which is its address too, as the app names one after its address; its kind, and what
// the page has under its name (where); what's wrong there (fault), and the same in words for the
// list over the demo (wrong), as the page itself doesn't say; and the sessions on it.
export interface DemoHost {
  id: number;
  name: string;
  kind: HostKind;
  where: string;
  fault: 'sign-in-rejected' | 'stopped';
  wrong: string;
  sessions: Tab[];
}
