import { HostKind } from './hostKind.ts';

// An SSH host, where Claude runs directly, as one of its users (see HostKind).
export class SshHostKind extends HostKind {
  readonly text = 'ssh-host';
  readonly noun = 'host server';
  readonly expected = 'the host you ran the command on';
  readonly download = 'about 60 MB';
}
