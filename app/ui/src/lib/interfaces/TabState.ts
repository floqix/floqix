import type { SavedTabState } from './SavedTabState.ts';
import type { TabActivity } from './TabActivity.ts';

// All that says which state a tab's session is in, such as working or asking (see
// SessionStates): what of it is saved (see SavedTabState) and what Claude is doing in it now
// (see TabActivity). Code that reads only these, such as SessionStates.of, takes this rather
// than a whole Tab.
export interface TabState extends SavedTabState, TabActivity {}
