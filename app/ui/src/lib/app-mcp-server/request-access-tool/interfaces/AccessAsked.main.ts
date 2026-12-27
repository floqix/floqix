import type { AccessWanted } from './AccessWanted.main.ts';

// What Claude asks RequestAccessTool for: the access it wants (wanted), or what's wrong with
// how it asked (problem), one or the other.
export interface AccessAsked {
  wanted?: AccessWanted;
  problem?: string;
}
