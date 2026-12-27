import type { KindWords } from './KindWords.ts';

// What Add a container and Add a host call things by, for each kind of host (see HostKind
// and HostKindWords): a container, and an SSH host.
export interface WordsByHostKind {
  container: KindWords;
  'ssh-host': KindWords;
}
