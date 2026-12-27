import { HostTarget } from './hostTarget.ts';

// The app's container on the local machine, which the app reaches through Docker itself, at
// no address (see HostTarget).
export class LocalMachineTarget extends HostTarget {
  readonly addresses: { host: string; port: number }[] = [];
}
