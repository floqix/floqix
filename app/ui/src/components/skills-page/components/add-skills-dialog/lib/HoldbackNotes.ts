// What the Add skills dialog's row says holds its skill back, for each kind of holdback (see
// Holdback in foundSkills.ts): a skill already in your list (in-list), or one with the same
// name as one there (same-name).
export interface HoldbackNotes {
  'in-list': string;
  'same-name': string;
}
