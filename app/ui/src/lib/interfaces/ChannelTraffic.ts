// The messages on one channel between the page and the main process since the app
// started (see handle and send in bridge.main.ts): those the page asked or the main
// process told it, by that word (direction, 'request' or 'event'), how many (count), the
// main process's time on them in ms, all of which it was busy and could do nothing else
// (busyMs), and for requests the time each took to answer, waiting on a file or a dialog
// included (answerMs).
export interface ChannelTraffic {
  channel: string;
  direction: string;
  count: number;
  busyMs: number;
  answerMs: number;
}
