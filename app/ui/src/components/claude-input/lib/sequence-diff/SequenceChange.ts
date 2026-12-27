// A place where two lists differ (see SequenceDiff): the items from start up to end of the first,
// which the second doesn't have there, and those from newStart up to newEnd of the second, which it
// has in their place. Either may be none.
export interface SequenceChange {
  start: number;
  end: number;
  newStart: number;
  newEnd: number;
}
