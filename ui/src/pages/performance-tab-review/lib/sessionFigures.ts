import type { TokenCounts } from '@/pages/performance-tab-review/lib/interfaces/TokenCounts';

// How the demos write a session's figures, briefly enough for a side panel.
export class SessionFigures {
  // A token count as briefly as it reads, as the context meter writes one: "840",
  // "40.4K", "6.2M".
  static tokens(count: number) {
    const unit = (value: number) => value.toFixed(1).replace(/\.0$/, '');
    if (count < 1_000) return `${Math.round(count)}`;
    if (count < 1_000_000) return `${unit(count / 1_000)}K`;
    return `${unit(count / 1_000_000)}M`;
  }

  // Every token of every kind (tokens) together.
  static allTokens(tokens: TokenCounts) {
    return tokens.input + tokens.cacheWrite + tokens.cacheRead + tokens.output;
  }

  // The share of what the model read that came from the cache, in percent: the higher, the
  // quicker and cheaper each request.
  static cacheShare(tokens: TokenCounts) {
    const read = tokens.input + tokens.cacheWrite + tokens.cacheRead;
    return read > 0 ? (100 * tokens.cacheRead) / read : 0;
  }

  // Dollars, to the cent: "$0.42", "$12.30".
  static cost(dollars: number) {
    return `$${dollars.toFixed(2)}`;
  }

  // A length of time, short, for a row or a bar's end: "38s", "4m 10s", "1h 5m".
  static shortDuration(seconds: number) {
    const total = Math.max(0, Math.round(seconds));
    if (total < 60) return `${total}s`;
    const minutes = Math.floor(total / 60);
    if (minutes < 60) return `${minutes}m ${total % 60}s`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }
}
