// Where a message you sent, which starts a turn, is in the conversation's list, in px from
// the top of what the list scrolls: its top, and the bottom of what you sent, its bubble
// or, for files sent alone, their row, above the row with its time.
export interface TurnPlace {
  top: number;
  bottom: number;
}
