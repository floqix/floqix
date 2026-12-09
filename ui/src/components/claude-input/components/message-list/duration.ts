// Adapted from the reference design's duration format; see THIRD_PARTY_NOTICES.md.
// Modified from the original.

// A length of time as the chat writes it.
export class Duration {
  // A length of time in ms as the thinking row's timer and "Worked for" show it, in whole
  // steps so it never shows a fraction: seconds up to a minute, starting at 1s ("1s",
  // "59s"), then minutes ("1m", "59m"), then hours and minutes ("1h", "1h 5m").
  static format(ms: number) {
    if (ms < 60_000) return `${Math.max(1, Math.floor(ms / 1000))}s`;
    const minutes = Math.floor(ms / 60_000);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return minutes % 60 === 0 ? `${hours}h` : `${hours}h ${minutes % 60}m`;
  }
}
