import type { NamedHost } from './NamedHost.ts';
import type { ReachedHost } from './ReachedHost.ts';

// A host as Add a container or Add a host adds it, before the app gives it an ID: its name,
// with its address and how the app reaches it (see NamedHost, ReachedHost and Host).
export interface NewHost extends ReachedHost, NamedHost {}
