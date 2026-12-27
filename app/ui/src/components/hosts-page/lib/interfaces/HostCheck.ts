import type { CheckFinding } from './CheckFinding.ts';

// One of the things that are checked of a host, as its page shows it: what it's about (name),
// what needs it, the app, Claude or everything that runs on the machine (group), and what came
// of it (see CheckFinding).
export interface HostCheck extends CheckFinding {
  name: string;
  group: 'Floqix' | 'Claude' | 'Machine';
}
