import type { SavedSessions } from './SavedSessions.ts';

// What loading the sessions found: the sessions as they were last saved (saved), left out
// when none are saved yet.
export interface LoadedSessions {
  saved?: SavedSessions;
}
