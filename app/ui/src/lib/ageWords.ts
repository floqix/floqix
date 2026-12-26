// Adapted from the reference design's terse and compact time formats, for the age of a
// session's last message in its sidebar; see THIRD_PARTY_NOTICES.md. Modified from the
// original: saying how long the words for an age hold.

// How long ago something was, its age in ms, as briefly as a sidebar row has room for, and
// in words (see MessageAge, SessionSummary and SessionWords). It needs no React, as the main
// process tells Claude ages too (see SessionFields in app-mcp-server/), and an installed
// copy of the app has no React for it. TimeAgo gives a component an age that's kept up to
// date.
export class AgeWords {
  private static readonly MINUTE = 60_000;
  private static readonly HOUR = 60 * AgeWords.MINUTE;
  private static readonly DAY = 24 * AgeWords.HOUR;

  // How long ago something was, as briefly as a sidebar row has room for: "now" for the
  // first minute, then "12m", "3h", "2d".
  static terse(age: number) {
    if (age < AgeWords.MINUTE) return 'now';
    if (age < AgeWords.HOUR) return `${Math.floor(age / AgeWords.MINUTE)}m`;
    if (age < AgeWords.DAY) return `${Math.floor(age / AgeWords.HOUR)}h`;
    return `${Math.floor(age / AgeWords.DAY)}d`;
  }

  // The same in words, for a tooltip: "just now", "12m ago", "3h ago", "2d ago".
  static inWords(age: number) {
    return age < AgeWords.MINUTE ? 'just now' : `${AgeWords.terse(age)} ago`;
  }

  // How long until the words for age next change: at its next whole minute, hour or day.
  static untilChange(age: number) {
    const step = age < AgeWords.HOUR ? AgeWords.MINUTE : age < AgeWords.DAY ? AgeWords.HOUR : AgeWords.DAY;
    return step - (age % step);
  }
}
