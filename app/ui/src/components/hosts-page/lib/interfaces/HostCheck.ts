import type { CheckGroup } from '../check-group/checkGroup.ts';
import type { HostFinding } from './HostFinding.ts';

// One of the things that are checked of a host, as its page shows it: what it's about (name),
// what needs it, the app, Claude or everything that runs on the machine (group), and what came
// of it.
export interface HostCheck extends HostFinding {
  name: string;
  group: CheckGroup;
}
