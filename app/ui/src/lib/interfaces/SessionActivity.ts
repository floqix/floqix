import type { ClaudeActivity } from './ClaudeActivity.ts';
import type { SavedActivity } from './SavedActivity.ts';

// All that the state of a session is worked out from (see SessionStates): what of it is saved,
// and what its claude is doing now.
export interface SessionActivity extends SavedActivity, ClaudeActivity {}
