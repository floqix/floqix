import type { Monitor } from '@mynaui/icons-react';

// Where some of the demos' projects are: the local machine, a container or an SSH host, by its
// name (name), with what it is (kind), how a sentence says that something is there (where), the
// icon the app gives it (Icon), and whether it's the local machine (local).
export interface DemoHost {
  name: string;
  kind: string;
  where: string;
  Icon: typeof Monitor;
  local: boolean;
}
