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
}
