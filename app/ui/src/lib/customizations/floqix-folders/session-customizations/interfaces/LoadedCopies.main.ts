// The copies in a project's .floqix folder that a claude was given to load as it started (see
// SessionCopies): the ID of each (ids; see CustomizationIds), and when that was (at), a Date.now()
// time.
export interface LoadedCopies {
  ids: string[];
  at: number;
}
