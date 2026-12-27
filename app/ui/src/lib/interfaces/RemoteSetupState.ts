import type { HostProblem } from '../bridge.ts';

// Where waiting for a remote host's host server has got to, which the app's command starts, in
// a container or on an SSH host (see RemoteSetup in remoteSetup.main.ts), at a step:
// - 'look': the app is looking for it at the address and port, with what it found there
//   last (found): nothing yet, as it's still looking ('looking'); no answer ('no-answer');
//   that the hostname doesn't resolve ('unresolved'); the host, with nothing listening on
//   the port ('port-closed'); something on the port that hasn't authorized the app's key, as
//   nothing has until the command has run there ('unauthorized'); or the host server, whose
//   code from the command has expired, so the command has to run again ('code-expired').
// - 'pair': something accepts connections there, and the app is checking that it's what the
//   command started.
// - 'connected': it is, and the app reaches it by the line reach (see HostLine). Claude runs
//   there as user, which a container from before it said so leaves out.
// - 'failed': something keeps the app from ever connecting (problem).
// The steps differ only by a field or two, which what reads them reads by step, so they're one
// interface rather than one each.
export interface RemoteSetupState {
  step: string;
  found?: string;
  reach?: string;
  user?: string;
  problem?: HostProblem;
}
