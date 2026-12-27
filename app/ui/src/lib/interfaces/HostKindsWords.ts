import type { KindWords } from './KindWords.ts';

// What Add a container and Add a host call things by, for each kind of host, by the kind
// (see HostKind, and HostKindWords).
export interface HostKindsWords {
  container: KindWords;
  'ssh-host': KindWords;
}
