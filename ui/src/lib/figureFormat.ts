// How a measured figure is written, the same wherever the app shows one, such as on the
// Performance page and in the Performance tab of a chat's side panel.
export class FigureFormat {
  // A size in bytes, in the largest unit it fills: '512 KB', '120 MB', '1.2 GB'.
  static bytes(bytes: number) {
    const units = ['bytes', 'KB', 'MB', 'GB', 'TB'];
    const unit = Math.max(0, units.findLastIndex((_, power) => bytes >= 1_024 ** power));
    const value = bytes / 1_024 ** unit;
    const digits = unit >= 3 && value < 10 ? 1 : 0;
    return `${value.toFixed(digits)} ${units[unit]}`;
  }

  // A share in percent: '0%', '<1%', '12%'.
  static percent(percent: number) {
    if (percent > 0 && percent < 1) return '<1%';
    return `${Math.round(percent)}%`;
  }

  // A time in ms: '<1 ms', '12 ms', '1.2 s'.
  static ms(ms: number) {
    if (ms < 1) return '<1 ms';
    if (ms < 1_000) return `${Math.round(ms)} ms`;
    return `${(ms / 1_000).toFixed(1)} s`;
  }

  // A count with its thousands marked: '12,345'.
  static count(count: number) {
    return Math.round(count).toLocaleString('en-US');
  }

  // A length of time in seconds, in its two largest units: '38 s', '4 min 10 s',
  // '2 h 5 min', '3 d 2 h'.
  static seconds(seconds: number) {
    const total = Math.max(0, Math.round(seconds));
    if (total < 60) return `${total} s`;
    const minutes = Math.floor(total / 60);
    if (minutes < 60) return `${minutes} min ${total % 60} s`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ${minutes % 60} min`;
    return `${Math.floor(hours / 24)} d ${hours % 24} h`;
  }

  // How long ago a time was, from now (both performance.now() or both Date.now()): 'just
  // now', '12 s ago', '4 min ago', '2 h ago'.
  static ago(at: number, now: number) {
    const seconds = Math.max(0, Math.round((now - at) / 1_000));
    if (seconds < 5) return 'just now';
    if (seconds < 60) return `${seconds} s ago`;
    if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ago`;
    return `${Math.floor(seconds / 3_600)} h ago`;
  }
}
