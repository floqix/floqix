import type { SessionWait } from '../../../../../../lib/interfaces/SessionWait.ts';

// What a TestProject starts with.
export interface TestProjectOptions {
  // The most of its sessions that may run at the same time, left out for any number.
  limit?: number;
  // How many sessions it has, 3 when left out.
  sessions?: number;
  // The ID of the host it's on, left out for one on the local machine.
  hostId?: number;
  // Which of its sessions waited their turn as the app last closed.
  waits?: SessionWait[];
}
