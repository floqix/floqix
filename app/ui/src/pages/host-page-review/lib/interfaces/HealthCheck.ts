import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';
import type { Room } from './Room.ts';

// One of a host's health checks, as a page shows it: what it's about (name), what came of it
// (state, as a step of setting a host up has one: found once it passed, and pending while it
// wasn't checked), in words (result), and how much is left of what it measures (room).
//
// One that failed has what's wrong as a sentence of its own (problem), whether that says all
// that result does (saysResult), what to do about it (help), and whether Reconnect does it
// (reconnects). failsWhen is the limit it's held to, and since, how long it has been as it is.
export interface HealthCheck {
  name: string;
  group: 'Floqix' | 'Claude' | 'Machine';
  state: Extract<SetupStepState, 'found' | 'failed' | 'pending' | 'running'>;
  result: string;
  room?: Room;
  problem?: string;
  saysResult?: boolean;
  help?: string;
  reconnects?: boolean;
  failsWhen: string;
  since: string;
}
