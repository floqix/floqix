import type { DemoSession } from './DemoSession.ts';

// A host of the review's demos: what the app knows of one today (its kind, address,
// projects, status, whether Claude is signed in there, and sessions), and what it would
// have to measure (cpu, a share of all its cores in percent, and memory, in GB).
export interface DemoHost {
  id: number;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  address: string;
  status: 'connected' | 'connecting' | 'offline' | 'signed-out';
  projects: string[];
  sessions: DemoSession[];
  cpu: number;
  memory: { used: number; total: number };
}
