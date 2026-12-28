import { HostKind } from './hostKind.ts';

// The app's container, on a host or on the local machine (see HostKind).
export class ContainerKind extends HostKind {
  readonly text = 'container';
  readonly noun = 'container';
  readonly expected = 'the one you started';
  readonly download = 'about 130 MB';
}
