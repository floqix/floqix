import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import type { PartStep } from './PartStep.ts';
import type { ProgramScript } from './ProgramScript.ts';

// What a part of a simulated session does (see SessionPart): when it starts and ends, in
// seconds on the simulation's clock, ending never when it says nothing, the steps it takes
// in turn, over and over, the programs it starts in the background and leaves running
// (keeps), each from its own moment on, whether or not the agent has ended since, and
// whether it has ended its turn, and waits for you (waits).
export interface PartScript extends Pick<SessionPart, 'key' | 'kind' | 'name' | 'detail'> {
  startsAt: number;
  endsAt?: number;
  steps: PartStep[];
  keeps: { from: number; program: ProgramScript }[];
  waits?: boolean;
}
