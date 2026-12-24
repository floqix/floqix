// How long a step or a chapter of a host's setup took, or has taken so far, as its row
// shows it: "0.4s" under 10 seconds, "12s" under a minute, and "1m 04s" after.
export class SetupTime {
  static format(seconds: number) {
    if (seconds < 10) return `${seconds.toFixed(1)}s`;
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${String(Math.round(seconds - minutes * 60)).padStart(2, '0')}s`;
  }
}
