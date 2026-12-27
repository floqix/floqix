import type { PlaceInLine } from './interfaces/PlaceInLine.ts';
import type { EndingByPluralRule } from './interfaces/EndingByPluralRule.ts';

// How the app says what a project's limit on its concurrent sessions does (see
// ConcurrencyLimit): where a session that waits its turn is in line, and how many sessions
// the project runs at the same time.
export class ConcurrencyLimitWords {
  // The endings of 1st, 2nd, 3rd and 4th, by the names Intl gives them.
  private static readonly ORDINALS = new Intl.PluralRules('en', { type: 'ordinal' });
  private static readonly ENDINGS: EndingByPluralRule = { one: 'st', two: 'nd', few: 'rd' };

  // A session's position in line (position, 1 for the next to run): "Next in line", then
  // "2nd in line".
  static position(position: number) {
    if (position === 1) return 'Next in line';
    return `${position}${ConcurrencyLimitWords.ENDINGS[ConcurrencyLimitWords.ORDINALS.select(position)] ?? 'th'} in line`;
  }

  // Where a session that waits its turn is in line, and what it waits for: "2nd in line ·
  // max 3 concurrent sessions", or its position alone once its project has no limit.
  static inLine({ position, limit }: PlaceInLine) {
    const words = ConcurrencyLimitWords.position(position);
    return limit === undefined ? words : `${words} · max ${ConcurrencyLimitWords.sessions(limit)}`;
  }

  // As many sessions as a limit lets run (limit): "1 concurrent session", or "3 concurrent
  // sessions".
  static sessions(limit: number) {
    return `${limit} concurrent ${limit === 1 ? 'session' : 'sessions'}`;
  }
}
