// A stretch of time, from one performance.now() time to another, such as a spell of
// typing or the time a chat was working.
export interface TimeSpan {
  from: number;
  to: number;
}
