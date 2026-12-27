// As much of a change's lines as the app shows, as a unified diff's hunks (patch): the first
// of them when there are more (truncated), and how many lines all of it has, not counting
// its hunks' headers and its notes on a missing line break (lineCount). See TruncatedPatch,
// which makes one for a ProposedChange.
export interface ShownPatch {
  patch: string;
  truncated: boolean;
  lineCount: number;
}
