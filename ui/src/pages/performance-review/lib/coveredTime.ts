import type { Figures } from './interfaces/Figures';

// What the figures cover, as the options' headings say it.
export class CoveredTime {
  // From Clear to the latest read: 'Since 2:14 PM, 12 min ago'.
  static since(figures: Figures) {
    const clock = new Date(figures.since).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `Since ${clock}, ${CoveredTime.minutes(figures)} min ago`;
  }

  // How many minutes the figures cover.
  static minutes(figures: Figures) {
    return Math.round((figures.now - figures.measures.since) / 60_000);
  }
}
