// What an option of the review adds to option A's Tasks page, which they all have: a Start
// button on each task that Claude hasn't started on, in the Status cell or the Session cell
// of its row, and wherever you write or read a task (start); or the rows in sections by
// whose turn it is (turns).
export interface PickupOption {
  start?: 'status' | 'session';
  turns?: boolean;
}
