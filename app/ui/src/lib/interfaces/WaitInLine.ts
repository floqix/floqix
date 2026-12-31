// A session's wait for its turn to run, while its project runs as many sessions as it may
// already (see ConcurrencyManager): when it joined the line (since, a Date.now() time), and
// whether your answer to something Claude asked is what waits (answered), which goes ahead
// of the messages that wait, as Claude has begun on it.
export interface WaitInLine {
  since: number;
  answered: boolean;
}
